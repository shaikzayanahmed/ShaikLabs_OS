import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Environment, Grid, Html, Lightformer, Line, OrbitControls, useGLTF } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import RealisticPartMesh from './RealisticPartMesh';
import type {
  AssemblyDefinition,
  HandGestureState,
  PartConnection,
  PartNode,
  PartShape,
  PartSimulationOutput,
  SimulationState,
  SnapPort,
} from '../types/universal';

export interface PortSelection {
  partId: string;
  portId: string;
  offset: [number, number, number];
}

export interface PhysicsTransform {
  position: [number, number, number];
  quaternion: [number, number, number, number];
}

export interface SpatialWorkbench3DProps {
  assembly: AssemblyDefinition;
  splitFactor: number;
  hologramMode: boolean;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  gesture: HandGestureState;
  pinStates: Record<number, number>;
  onSpawnVoxel?: (pos: [number, number, number]) => void;
  simulationState?: SimulationState;
  wireMode?: boolean;
  pendingPort?: PortSelection | null;
  onSelectPort?: (port: PortSelection) => void;
  physicsEnabled?: boolean;
  physicsTransforms?: Record<string, PhysicsTransform>;
  onMovePart?: (partId: string, pos: [number, number, number]) => void;
}

type OrbitControlsRef = React.ComponentRef<typeof OrbitControls>;
type LineRef = React.ComponentRef<typeof Line>;

const WIRE_SEGMENTS = 12;
const THRUSTER_PARTICLE_COUNT = 96;

/** Normalize Arduino pin values from either 0..1 digital or 0..255 PWM into 0..1. */
function normalizePinValue(raw: number | undefined): number {
  if (raw === undefined || Number.isNaN(raw)) return 0;
  if (raw > 1) return Math.min(1, raw / 255);
  return Math.max(0, raw);
}

function getPartIdentifier(part: PartNode): string {
  return (part.catalogType ?? part.id).toLowerCase();
}

function getPortColor(kind: SnapPort['kind'], isPending: boolean, isHovered: boolean): string {
  if (isPending) return '#fbbf24';
  if (isHovered) return '#fde047';
  switch (kind) {
    case 'mechanical':
      return '#f59e0b';
    case 'fluid':
      return '#38bdf8';
    case 'voxel':
      return '#34d399';
    case 'electrical':
    default:
      return '#22d3ee';
  }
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

interface GltfPartModelProps {
  url: string;
  hologramMode: boolean;
}

const GltfPartModel: React.FC<GltfPartModelProps> = ({ url, hologramMode }) => {
  const { scene } = useGLTF(url);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        const mesh = node as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (hologramMode && mesh.material) {
          const mat = (mesh.material as THREE.Material).clone();
          if ('wireframe' in mat) {
            (mat as THREE.MeshStandardMaterial).wireframe = true;
          }
          mat.transparent = true;
          mat.opacity = 0.85;
          mesh.material = mat;
        }
      }
    });
    return clone;
  }, [scene, hologramMode]);

  return <primitive object={clonedScene} />;
};

interface ThrusterExhaustParticlesProps {
  thrust: number;
  nozzleY: number;
}

/**
 * GPU-friendly <points> particle system for rocket-thruster exhaust & sparks.
 * Pre-allocates typed arrays once and updates BufferAttributes in-place in useFrame.
 */
const ThrusterExhaustParticles: React.FC<ThrusterExhaustParticlesProps> = ({
  thrust,
  nozzleY,
}) => {
  const geometryRef = useRef<THREE.BufferGeometry>(null);

  const state = useMemo(() => {
    const positions = new Float32Array(THRUSTER_PARTICLE_COUNT * 3);
    const colors = new Float32Array(THRUSTER_PARTICLE_COUNT * 3);
    const velocities = new Float32Array(THRUSTER_PARTICLE_COUNT * 3);
    const ages = new Float32Array(THRUSTER_PARTICLE_COUNT);
    const lifetimes = new Float32Array(THRUSTER_PARTICLE_COUNT);

    for (let i = 0; i < THRUSTER_PARTICLE_COUNT; i++) {
      ages[i] = Math.random();
      lifetimes[i] = 0.28 + Math.random() * 0.35;
      const angle = Math.random() * Math.PI * 2;
      const radial = Math.random() * 0.08;
      positions[i * 3] = Math.cos(angle) * radial;
      positions[i * 3 + 1] = nozzleY - Math.random() * 0.4;
      positions[i * 3 + 2] = Math.sin(angle) * radial;

      velocities[i * 3] = (Math.random() - 0.5) * 0.45;
      velocities[i * 3 + 1] = -(1.8 + Math.random() * 2.2);
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.45;

      colors[i * 3] = 1;
      colors[i * 3 + 1] = 0.75;
      colors[i * 3 + 2] = 0.25;
    }

    return { positions, colors, velocities, ages, lifetimes };
  }, [nozzleY]);

  useFrame((_, delta) => {
    const geom = geometryRef.current;
    if (!geom) return;

    const dt = Math.min(delta, 0.05);
    const speedScale = 0.65 + thrust * 1.45;
    const { positions, colors, velocities, ages, lifetimes } = state;

    for (let i = 0; i < THRUSTER_PARTICLE_COUNT; i++) {
      ages[i] += dt;
      if (ages[i] >= lifetimes[i]) {
        ages[i] = 0;
        lifetimes[i] = 0.22 + Math.random() * 0.32;
        const angle = Math.random() * Math.PI * 2;
        const radial = Math.random() * 0.09;
        positions[i * 3] = Math.cos(angle) * radial;
        positions[i * 3 + 1] = nozzleY;
        positions[i * 3 + 2] = Math.sin(angle) * radial;

        const spread = 0.35 + thrust * 0.55;
        velocities[i * 3] = Math.cos(angle) * spread * (0.4 + Math.random() * 0.8);
        velocities[i * 3 + 1] = -(1.9 + Math.random() * 2.4) * speedScale;
        velocities[i * 3 + 2] = Math.sin(angle) * spread * (0.4 + Math.random() * 0.8);
      } else {
        positions[i * 3] += velocities[i * 3] * dt;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * dt;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * dt;
      }

      const lifeT = Math.min(1, ages[i] / lifetimes[i]);
      // Transition from hot white-cyan/amber core to fiery orange-red tail
      if (lifeT < 0.25) {
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.92;
        colors[i * 3 + 2] = 0.65 + (1 - lifeT * 4) * 0.35;
      } else {
        const fade = 1 - (lifeT - 0.25) / 0.75;
        colors[i * 3] = 1.0 * fade;
        colors[i * 3 + 1] = 0.42 * fade * fade;
        colors[i * 3 + 2] = 0.08 * fade;
      }
    }

    const posAttr = geom.getAttribute('position') as THREE.BufferAttribute | undefined;
    const colAttr = geom.getAttribute('color') as THREE.BufferAttribute | undefined;
    if (posAttr) posAttr.needsUpdate = true;
    if (colAttr) colAttr.needsUpdate = true;
  });

  return (
    <group>
      <points frustumCulled={false}>
        <bufferGeometry ref={geometryRef}>
          <bufferAttribute
            attach="attributes-position"
            args={[state.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[state.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.07 + thrust * 0.05}
          vertexColors
          transparent
          opacity={0.92}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
      <pointLight
        position={[0, nozzleY - 0.18, 0]}
        color="#fb923c"
        intensity={thrust * 3.2}
        distance={3.6}
        decay={2}
      />
    </group>
  );
};

interface SnapPortNodeProps {
  partId: string;
  port: SnapPort;
  isPending: boolean;
  onSelectPort?: (port: PortSelection) => void;
}

const SnapPortNode: React.FC<SnapPortNodeProps> = ({
  partId,
  port,
  isPending,
  onSelectPort,
}) => {
  const [portHovered, setPortHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (isPending) {
      const pulse = 1.2 + Math.sin(clock.elapsedTime * 8) * 0.25;
      mesh.scale.setScalar(pulse);
    } else {
      mesh.scale.setScalar(portHovered ? 1.3 : 1);
    }
  });

  const color = getPortColor(port.kind, isPending, portHovered);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectPort?.({
      partId,
      portId: port.id,
      offset: port.localPos,
    });
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setPortHovered(true);
    document.body.style.cursor = 'crosshair';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setPortHovered(false);
    document.body.style.cursor = 'auto';
  };

  return (
    <group position={port.localPos}>
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isPending ? 2.4 : portHovered ? 1.9 : 1.15}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
      {(portHovered || isPending) && (
        <Html
          position={[0, 0.1, 0]}
          center
          distanceFactor={7}
          zIndexRange={[30, 0]}
          className="pointer-events-none select-none"
        >
          <div className="px-1.5 py-0.5 rounded bg-slate-950/90 border border-cyan-400/60 text-[9px] font-mono text-cyan-200 whitespace-nowrap">
            {port.label}
          </div>
        </Html>
      )}
    </group>
  );
};

interface PartMeshProps {
  part: PartNode;
  splitFactor: number;
  hologramMode: boolean;
  isSelected: boolean;
  onSelectPart: (partId: string | null) => void;
  pinStates: Record<number, number>;
  livePositionsRef: React.MutableRefObject<Map<string, THREE.Vector3>>;
  partOutput?: PartSimulationOutput;
  wireMode?: boolean;
  pendingPort?: PortSelection | null;
  onSelectPort?: (port: PortSelection) => void;
  physicsEnabled?: boolean;
  physicsTransform?: PhysicsTransform;
}

const PartMesh: React.FC<PartMeshProps> = ({
  part,
  splitFactor,
  hologramMode,
  isSelected,
  onSelectPart,
  pinStates,
  livePositionsRef,
  partOutput,
  wireMode,
  pendingPort,
  onSelectPort,
  physicsEnabled,
  physicsTransform,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const actuatorRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetQuat = useMemo(() => new THREE.Quaternion(), []);
  const baseQuat = useMemo(() => {
    const [rx, ry, rz] = part.rotation ?? [0, 0, 0];
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  }, [part.rotation]);

  const partIdentifier = useMemo(() => getPartIdentifier(part), [part]);
  const isServoOrArm = partIdentifier.includes('robot-arm-link');
  const isMotorOrWheel = partIdentifier.includes('dc-motor');
  const isThruster =
    partIdentifier.includes('rocket-thruster') ||
    partIdentifier.includes('bell-nozzle');

  // Determine live LED drive if this part corresponds to D13 or D9
  const ledPin = part.id === 'led-d13' ? 13 : part.id === 'led-d9' ? 9 : null;
  const ledLevel =
    ledPin !== null
      ? Math.max(normalizePinValue(pinStates[ledPin]), partOutput?.power ?? 0)
      : (partOutput?.power ?? 0);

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

    if (physicsEnabled && physicsTransform) {
      targetPos.set(
        physicsTransform.position[0],
        physicsTransform.position[1],
        physicsTransform.position[2]
      );
      group.position.lerp(targetPos, Math.min(1, lerpAlpha * 1.5));

      targetQuat.set(
        physicsTransform.quaternion[0],
        physicsTransform.quaternion[1],
        physicsTransform.quaternion[2],
        physicsTransform.quaternion[3]
      );
      group.quaternion.slerp(targetQuat, Math.min(1, lerpAlpha * 1.5));
    } else {
      targetPos.set(
        part.position[0] + part.explodeVector[0] * splitFactor,
        part.position[1] + part.explodeVector[1] * splitFactor,
        part.position[2] + part.explodeVector[2] * splitFactor
      );
      group.position.lerp(targetPos, lerpAlpha);
      group.quaternion.slerp(baseQuat, lerpAlpha);
    }

    // Animated actuators (servo/arm angle + motor/wheel continuous RPM)
    const actuator = actuatorRef.current;
    if (actuator) {
      if (isServoOrArm && partOutput?.angleDeg !== undefined) {
        const targetAngleRad = THREE.MathUtils.degToRad(partOutput.angleDeg);
        actuator.rotation.y = THREE.MathUtils.lerp(
          actuator.rotation.y,
          targetAngleRad,
          lerpAlpha
        );
      } else if (isMotorOrWheel && partOutput?.rpm) {
        const radPerSec = (partOutput.rpm * Math.PI * 2) / 60;
        actuator.rotation.y += radPerSec * clampedDelta;
      } else if (actuator.rotation.y !== 0) {
        actuator.rotation.y = THREE.MathUtils.lerp(
          actuator.rotation.y,
          0,
          lerpAlpha
        );
      }
    }

    const tracked = livePositionsRef.current.get(part.id);
    if (tracked) {
      tracked.copy(group.position);
    } else {
      livePositionsRef.current.set(part.id, group.position.clone());
    }
  });

  const isHighlighted = isSelected || hovered;
  const showBadge = isSelected || hovered || splitFactor > 0.25;
  const showPorts = Boolean(wireMode || isHighlighted) && Boolean(part.ports?.length);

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

  const nozzleYOffset = useMemo(() => {
    const [, d1, d2] = part.dimensions;
    const height = part.shape === 'cone' ? d1 || d2 : d1;
    return -height * 0.52;
  }, [part.dimensions, part.shape]);

  const thrustLevel = partOutput?.thrust ?? 0;

  return (
    <group
      ref={groupRef}
      position={part.position}
      rotation={part.rotation ?? [0, 0, 0]}
    >
      <group
        ref={actuatorRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        {part.gltfUrl ? (
          <Suspense
            fallback={
              <mesh castShadow receiveShadow>
                <PartGeometry shape={part.shape} dimensions={part.dimensions} />
                <meshStandardMaterial
                  color={part.color}
                  wireframe={hologramMode}
                  transparent
                  opacity={0.5}
                />
              </mesh>
            }
          >
            <GltfPartModel url={part.gltfUrl} hologramMode={hologramMode} />
          </Suspense>
        ) : (
          <RealisticPartMesh
            part={part}
            hologramMode={hologramMode}
            power={ledLevel}
            angleDeg={partOutput?.angleDeg}
            rpm={partOutput?.rpm}
          />
        )}

        {/* Cyan wireframe selection/hover outline */}
        {isHighlighted && !part.gltfUrl && (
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
      </group>

      {/* Interactive SnapPorts */}
      {showPorts &&
        part.ports?.map((port) => (
          <SnapPortNode
            key={port.id}
            partId={part.id}
            port={port}
            isPending={
              pendingPort?.partId === part.id && pendingPort?.portId === port.id
            }
            onSelectPort={onSelectPort}
          />
        ))}

      {/* GPU Thruster Exhaust / Spark Particle System */}
      {isThruster && thrustLevel > 0.05 && (
        <ThrusterExhaustParticles
          thrust={thrustLevel}
          nozzleY={nozzleYOffset}
        />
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
              {isServoOrArm && partOutput?.angleDeg !== undefined && (
                <span className="text-amber-300">
                  {Math.round(partOutput.angleDeg)}°
                </span>
              )}
              {isMotorOrWheel && partOutput?.rpm !== undefined && partOutput.rpm > 0 && (
                <span className="text-amber-300">
                  {Math.round(partOutput.rpm)} RPM
                </span>
              )}
              {isThruster && thrustLevel > 0.05 && (
                <span className="text-orange-300">
                  THRUST {Math.round(thrustLevel * 100)}%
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
  isActive: boolean;
  livePositionsRef: React.MutableRefObject<Map<string, THREE.Vector3>>;
}

const ConnectionWire: React.FC<ConnectionWireProps> = ({
  connection,
  hologramMode,
  isActive,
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

  useFrame(({ clock }) => {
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

    if (isActive && line.material) {
      const pulse = 0.68 + 0.32 * Math.sin(clock.elapsedTime * 9);
      line.material.opacity = pulse;
      line.material.linewidth = 3.2 + 0.9 * Math.sin(clock.elapsedTime * 9);
    }
  });

  const wireColor = isActive
    ? '#fde047'
    : hologramMode
      ? '#22d3ee'
      : connection.color;

  return (
    <Line
      ref={lineRef}
      points={initialPoints}
      color={wireColor}
      lineWidth={isActive ? 3.4 : hologramMode ? 1.5 : 2.2}
      transparent
      opacity={isActive ? 0.95 : hologramMode ? 0.75 : 0.92}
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
  simulationState,
  wireMode,
  pendingPort,
  onSelectPort,
  physicsEnabled,
  physicsTransforms,
  onMovePart,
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
    if (e.nativeEvent.shiftKey && selectedPartId && onMovePart) {
      e.stopPropagation();
      const current = assembly.parts.find((p) => p.id === selectedPartId);
      const y = current ? current.position[1] : 0.4;
      onMovePart(selectedPartId, [
        Number(e.point.x.toFixed(2)),
        y,
        Number(e.point.z.toFixed(2)),
      ]);
      return;
    }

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

  const activeWireSet = useMemo(
    () => new Set(simulationState?.activeWireIds ?? []),
    [simulationState?.activeWireIds]
  );

  return (
    <>
      {/* Lighting rig: ambient + high-res shadow-casting key light + cyan Stark rim light */}
      <ambientLight intensity={hologramMode ? 0.35 : 0.6} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={hologramMode ? 0.9 : 1.5}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
      />
      <directionalLight
        position={[-6, 4, -5]}
        intensity={hologramMode ? 1.4 : 0.85}
        color="#22d3ee"
      />
      <pointLight position={[0, 3.5, 0]} intensity={0.45} color="#06b6d4" />

      {/* Offline studio IBL reflections using Lightformer softboxes */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#f8fafc"
            position={[0, 6, -2]}
            scale={[10, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#38bdf8"
            position={[-6, 3, 4]}
            scale={[6, 3, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#fef3c7"
            position={[6, 2, 4]}
            scale={[6, 3, 1]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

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

      {/* Transparent shadow-receiving floor plane for voxel spawning, part moves & deselection */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={handleFloorClick}
      >
        <planeGeometry args={[40, 40]} />
        <shadowMaterial transparent opacity={0.36} color="#020617" />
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
          partOutput={simulationState?.partOutputs?.[part.id]}
          wireMode={wireMode}
          pendingPort={pendingPort}
          onSelectPort={onSelectPort}
          physicsEnabled={physicsEnabled}
          physicsTransform={physicsTransforms?.[part.id]}
        />
      ))}

      {/* Dynamic 3D Jumper Wires */}
      {assembly.connections?.map((conn) => (
        <ConnectionWire
          key={conn.id}
          connection={conn}
          hologramMode={hologramMode}
          isActive={activeWireSet.has(conn.id)}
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

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.7} />
      </EffectComposer>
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
        dpr={[1, 2]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        camera={{ position: [4.5, 3.2, 5.2], fov: 45 }}
        onPointerMissed={() => props.onSelectPart(null)}
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
};

export default SpatialWorkbench3D;
