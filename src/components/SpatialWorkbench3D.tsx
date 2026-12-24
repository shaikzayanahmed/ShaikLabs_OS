import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Grid, Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type {
  AssemblyDefinition,
  HandGestureState,
  PartConnection,
  PartNode,
  PartShape,
} from '../types/universal';

export interface SpatialWorkbench3DProps {
  assembly: AssemblyDefinition;
  splitFactor: number;
  hologramMode: boolean;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  gesture: HandGestureState;
  pinStates: Record<number, number>;
  onSpawnVoxel?: (pos: [number, number, number]) => void;
}

type OrbitControlsRef = React.ComponentRef<typeof OrbitControls>;
type LineRef = React.ComponentRef<typeof Line>;

/** Normalize Arduino pin values from either 0..1 digital or 0..255 PWM into 0..1. */
function normalizePinValue(raw: number | undefined): number {
  if (raw === undefined || Number.isNaN(raw)) return 0;
  if (raw > 1) return Math.min(1, raw / 255);
  return Math.max(0, raw);
}

interface PartGeometryProps {
  shape: PartShape;
  dimensions: [number, number, number];
}

const PartGeometry: React.FC<PartGeometryProps> = ({ shape, dimensions }) => {
  const [d0, d1, d2] = dimensions;

  switch (shape) {
    case 'cylinder':
      return <cylinderGeometry args={[d0, d1, d2, 32]} />;
    case 'cone':
      return <coneGeometry args={[d0, d1 || d2, 32]} />;
    case 'sphere':
      return <sphereGeometry args={[d0, 32, 32]} />;
    case 'torus':
      return <torusGeometry args={[d0, d1, 16, 48]} />;
    case 'pcb':
    case 'breadboard':
    case 'box':
    default:
      return <boxGeometry args={[d0, d1, d2]} />;
  }
};

interface PartMeshProps {
  part: PartNode;
  splitFactor: number;
  hologramMode: boolean;
  isSelected: boolean;
  onSelectPart: (partId: string | null) => void;
  pinStates: Record<number, number>;
  livePositionsRef: React.MutableRefObject<Map<string, THREE.Vector3>>;
}

const PartMesh: React.FC<PartMeshProps> = ({
  part,
  splitFactor,
  hologramMode,
  isSelected,
  onSelectPart,
  pinStates,
  livePositionsRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const targetPos = useMemo(() => new THREE.Vector3(), []);

  // Determine live LED drive if this part corresponds to D13 or D9
  const ledPin = part.id === 'led-d13' ? 13 : part.id === 'led-d9' ? 9 : null;
  const ledLevel = ledPin !== null ? normalizePinValue(pinStates[ledPin]) : 0;

  useEffect(() => {
    if (!livePositionsRef.current.has(part.id)) {
      livePositionsRef.current.set(
        part.id,
        new THREE.Vector3(...part.position)
      );
    }
  }, [part.id, part.position, livePositionsRef]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const clampedDelta = Math.min(delta, 0.1);
    const lerpAlpha = 1 - Math.exp(-10 * clampedDelta);

    targetPos.set(
      part.position[0] + part.explodeVector[0] * splitFactor,
      part.position[1] + part.explodeVector[1] * splitFactor,
      part.position[2] + part.explodeVector[2] * splitFactor
    );

    group.position.lerp(targetPos, lerpAlpha);

    const tracked = livePositionsRef.current.get(part.id);
    if (tracked) {
      tracked.copy(group.position);
    } else {
      livePositionsRef.current.set(part.id, group.position.clone());
    }
  });

  const isHighlighted = isSelected || hovered;
  const showBadge = isSelected || hovered || splitFactor > 0.25;

  const baseEmissive = part.emissive ?? (hologramMode ? part.color : '#000000');
  const emissiveColor =
    ledPin !== null && ledLevel > 0.01
      ? part.color
      : isHighlighted
        ? '#22d3ee'
        : baseEmissive;

  const emissiveIntensity =
    ledPin !== null
      ? (hologramMode ? 0.35 : 0.1) + ledLevel * 2.8
      : isHighlighted
        ? 0.85
        : hologramMode
          ? 0.55
          : part.emissive
            ? 0.45
            : 0;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectPart(isSelected ? null : part.id);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const badgeYOffset = useMemo(() => {
    const [, d1, d2] = part.dimensions;
    const vertical = part.shape === 'cylinder' ? d2 : d1;
    return Math.max(0.35, vertical * 0.6 + 0.22);
  }, [part.dimensions, part.shape]);

  return (
    <group
      ref={groupRef}
      position={part.position}
      rotation={part.rotation ?? [0, 0, 0]}
    >
      <mesh
        castShadow
        receiveShadow
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <PartGeometry shape={part.shape} dimensions={part.dimensions} />
        <meshStandardMaterial
          color={hologramMode ? '#083344' : part.color}
          metalness={hologramMode ? 0.2 : (part.metalness ?? 0.35)}
          roughness={hologramMode ? 0.25 : (part.roughness ?? 0.45)}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          wireframe={hologramMode}
          transparent={hologramMode}
          opacity={hologramMode ? 0.88 : 1}
        />
      </mesh>

      {/* Cyan wireframe selection/hover outline */}
      {isHighlighted && (
        <mesh scale={1.035}>
          <PartGeometry shape={part.shape} dimensions={part.dimensions} />
          <meshBasicMaterial
            color="#22d3ee"
            wireframe
            transparent
            opacity={isSelected ? 0.85 : 0.45}
          />
        </mesh>
      )}

      {/* Dynamic point light for active D9 / D13 LEDs */}
      {ledPin !== null && ledLevel > 0.02 && (
        <pointLight
          color={part.color}
          intensity={ledLevel * 2.6}
          distance={2.8}
          decay={2}
        />
      )}

      {/* Floating Stark callout badge */}
      {showBadge && (
        <Html
          position={[0, badgeYOffset, 0]}
          center
          distanceFactor={8}
          zIndexRange={[20, 0]}
          className="pointer-events-none select-none"
        >
          <div
            className={`px-2 py-1 rounded border text-[10px] font-mono tracking-wider whitespace-nowrap backdrop-blur-md transition-all ${
              isSelected
                ? 'bg-cyan-950/85 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                : 'bg-slate-950/75 border-cyan-500/40 text-cyan-300/90'
            }`}
          >
            <div className="font-semibold uppercase">{part.name}</div>
            <div className="text-[9px] text-cyan-400/75 flex items-center gap-1.5">
              <span>{part.category}</span>
              {ledPin !== null && (
                <span className="text-emerald-300">
                  D{ledPin}: {Math.round(ledLevel * 100)}%
                </span>
              )}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

interface ConnectionWireProps {
  connection: PartConnection;
  hologramMode: boolean;
  livePositionsRef: React.MutableRefObject<Map<string, THREE.Vector3>>;
}

const WIRE_SEGMENTS = 12;

const ConnectionWire: React.FC<ConnectionWireProps> = ({
  connection,
  hologramMode,
  livePositionsRef,
}) => {
  const lineRef = useRef<LineRef>(null);

  const initialPoints = useMemo<[number, number, number][]>(
    () => Array.from({ length: WIRE_SEGMENTS + 1 }, () => [0, 0, 0]),
    []
  );

  const startVec = useMemo(() => new THREE.Vector3(), []);
  const endVec = useMemo(() => new THREE.Vector3(), []);
  const midVec = useMemo(() => new THREE.Vector3(), []);
  const curvePoint = useMemo(() => new THREE.Vector3(), []);
  const flatPositions = useMemo(
    () => new Float32Array((WIRE_SEGMENTS + 1) * 3),
    []
  );

  useFrame(() => {
    const line = lineRef.current;
    if (!line) return;

    const fromPos = livePositionsRef.current.get(connection.fromPart);
    const toPos = livePositionsRef.current.get(connection.toPart);
    if (!fromPos || !toPos) return;

    startVec.set(
      fromPos.x + connection.fromOffset[0],
      fromPos.y + connection.fromOffset[1],
      fromPos.z + connection.fromOffset[2]
    );
    endVec.set(
      toPos.x + connection.toOffset[0],
      toPos.y + connection.toOffset[1],
      toPos.z + connection.toOffset[2]
    );

    const distance = startVec.distanceTo(endVec);
    const archHeight = Math.min(0.85, 0.18 + distance * 0.22);

    midVec
      .addVectors(startVec, endVec)
      .multiplyScalar(0.5)
      .add(new THREE.Vector3(0, archHeight, 0));

    for (let i = 0; i <= WIRE_SEGMENTS; i++) {
      const t = i / WIRE_SEGMENTS;
      const oneMinusT = 1 - t;
      // Quadratic Bezier interpolation: (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
      curvePoint
        .set(0, 0, 0)
        .addScaledVector(startVec, oneMinusT * oneMinusT)
        .addScaledVector(midVec, 2 * oneMinusT * t)
        .addScaledVector(endVec, t * t);

      flatPositions[i * 3] = curvePoint.x;
      flatPositions[i * 3 + 1] = curvePoint.y;
      flatPositions[i * 3 + 2] = curvePoint.z;
    }

    line.geometry.setPositions(flatPositions);
  });

  return (
    <Line
      ref={lineRef}
      points={initialPoints}
      color={hologramMode ? '#22d3ee' : connection.color}
      lineWidth={hologramMode ? 1.5 : 2.2}
      transparent
      opacity={hologramMode ? 0.75 : 0.92}
    />
  );
};

interface SceneContentProps extends SpatialWorkbench3DProps {}

const SceneContent: React.FC<SceneContentProps> = ({
  assembly,
  splitFactor,
  hologramMode,
  selectedPartId,
  onSelectPart,
  gesture,
  pinStates,
  onSpawnVoxel,
}) => {
  const controlsRef = useRef<OrbitControlsRef>(null);
  const livePositionsRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const prevGestureModeRef = useRef<HandGestureState['mode']>('IDLE');

  const { camera } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndcVec = useMemo(() => new THREE.Vector2(), []);
  const groundPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    []
  );
  const intersectTarget = useMemo(() => new THREE.Vector3(), []);

  // Reset tracked positions when switching assemblies
  useEffect(() => {
    livePositionsRef.current.clear();
    for (const part of assembly.parts) {
      livePositionsRef.current.set(
        part.id,
        new THREE.Vector3(...part.position)
      );
    }
  }, [assembly]);

  // Apply hand-gesture ORBIT deltas & edge-triggered voxel PINCH spawning
  useFrame(() => {
    const controls = controlsRef.current;

    if (
      controls &&
      gesture.mode === 'ORBIT' &&
      gesture.orbitDelta !== null
    ) {
      const sensitivity = 3.2;
      const nextAzimuth =
        controls.getAzimuthalAngle() - gesture.orbitDelta.dx * sensitivity;
      const nextPolar = Math.max(
        0.15,
        Math.min(
          Math.PI / 2 - 0.05,
          controls.getPolarAngle() - gesture.orbitDelta.dy * sensitivity
        )
      );

      controls.setAzimuthalAngle(nextAzimuth);
      controls.setPolarAngle(nextPolar);
      controls.update();
    }

    const enteredPinch =
      gesture.mode === 'PINCH' && prevGestureModeRef.current !== 'PINCH';
    prevGestureModeRef.current = gesture.mode;

    if (
      enteredPinch &&
      assembly.domain === 'voxel' &&
      onSpawnVoxel &&
      gesture.pointerNDC
    ) {
      ndcVec.set(gesture.pointerNDC.x, gesture.pointerNDC.y);
      raycaster.setFromCamera(ndcVec, camera);
      const hit = raycaster.ray.intersectPlane(groundPlane, intersectTarget);
      if (hit) {
        onSpawnVoxel([
          Math.round(hit.x),
          0.5,
          Math.round(hit.z),
        ]);
      }
    }
  });

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    if (assembly.domain === 'voxel' && onSpawnVoxel) {
      e.stopPropagation();
      onSpawnVoxel([
        Math.round(e.point.x),
        0.5,
        Math.round(e.point.z),
      ]);
      return;
    }
    onSelectPart(null);
  };

  return (
    <>
      {/* Lighting rig: ambient + key directional + cyan Stark rim light */}
      <ambientLight intensity={hologramMode ? 0.35 : 0.6} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={hologramMode ? 0.9 : 1.45}
        color="#f8fafc"
        castShadow
      />
      <directionalLight
        position={[-6, 4, -5]}
        intensity={hologramMode ? 1.4 : 0.85}
        color="#22d3ee"
      />
      <pointLight position={[0, 3.5, 0]} intensity={0.45} color="#06b6d4" />

      {/* Stark holographic Grid floor */}
      <Grid
        position={[0, -0.01, 0]}
        args={[24, 24]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#0e7490"
        sectionSize={2}
        sectionThickness={1.1}
        sectionColor="#22d3ee"
        fadeDistance={18}
        fadeStrength={1.5}
        infiniteGrid
      />

      {/* Invisible floor plane for voxel click-to-spawn & deselection */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onClick={handleFloorClick}
      >
        <planeGeometry args={[40, 40]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Assembly Parts */}
      {assembly.parts.map((part) => (
        <PartMesh
          key={part.id}
          part={part}
          splitFactor={splitFactor}
          hologramMode={hologramMode}
          isSelected={selectedPartId === part.id}
          onSelectPart={onSelectPart}
          pinStates={pinStates}
          livePositionsRef={livePositionsRef}
        />
      ))}

      {/* Dynamic 3D Jumper Wires */}
      {assembly.connections?.map((conn) => (
        <ConnectionWire
          key={conn.id}
          connection={conn}
          hologramMode={hologramMode}
          livePositionsRef={livePositionsRef}
        />
      ))}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={2.2}
        maxDistance={16}
        maxPolarAngle={Math.PI / 2 - 0.03}
      />
    </>
  );
};

export const SpatialWorkbench3D: React.FC<SpatialWorkbench3DProps> = (
  props
) => {
  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [4.5, 3.2, 5.2], fov: 45 }}
        onPointerMissed={() => props.onSelectPart(null)}
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
};

export default SpatialWorkbench3D;
