import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PartNode } from '../types/universal';

export interface RealisticPartMeshProps {
  part: PartNode;
  hologramMode: boolean;
  power: number;
  angleDeg?: number;
  rpm?: number;
}

const HOLO_COLOR = '#083344';
const HOLO_EMISSIVE = '#22d3ee';

interface HoloMatProps {
  hologramMode: boolean;
  color: string;
  metalness?: number;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
}

function getMatProps({
  hologramMode,
  color,
  metalness = 0.3,
  roughness = 0.45,
  emissive = '#000000',
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  side = THREE.FrontSide,
}: HoloMatProps) {
  if (hologramMode) {
    return {
      color: HOLO_COLOR,
      metalness: 0.2,
      roughness: 0.25,
      emissive: HOLO_EMISSIVE,
      emissiveIntensity: 0.7,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
      side,
    };
  }
  return {
    color,
    metalness,
    roughness,
    emissive,
    emissiveIntensity,
    wireframe: false,
    transparent,
    opacity,
    side,
  };
}

// ---------------------------------------------------------------------------
// 1. Arduino Uno
// ---------------------------------------------------------------------------
const ArduinoUnoModel: React.FC<{
  dimensions: [number, number, number];
  hologramMode: boolean;
  power: number;
}> = ({ dimensions, hologramMode, power }) => {
  const [w, h, d] = dimensions;
  const pcbH = Math.max(0.03, h * 0.45);
  const pinsRef = useRef<THREE.InstancedMesh>(null);

  const pinCount = 26; // 14 top + 12 bottom
  useEffect(() => {
    const mesh = pinsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    // Top digital header pins
    for (let i = 0; i < 14; i++) {
      const x = -w * 0.26 + (i / 13) * (w * 0.62);
      dummy.position.set(x, pcbH * 0.5 + 0.038, -d * 0.42);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    // Bottom power/analog header pins
    for (let i = 0; i < 12; i++) {
      const x = -w * 0.2 + (i / 11) * (w * 0.56);
      dummy.position.set(x, pcbH * 0.5 + 0.038, d * 0.42);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [w, d, pcbH]);

  return (
    <group>
      {/* Teal PCB */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, pcbH, d]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#00878F',
            roughness: 0.35,
            metalness: 0.15,
          })}
        />
      </mesh>

      {/* Top & bottom black female pin header strips */}
      <mesh position={[w * 0.05, pcbH * 0.5 + 0.025, -d * 0.42]} castShadow>
        <boxGeometry args={[w * 0.66, 0.05, 0.065]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#111827', roughness: 0.55 })}
        />
      </mesh>
      <mesh position={[w * 0.08, pcbH * 0.5 + 0.025, d * 0.42]} castShadow>
        <boxGeometry args={[w * 0.6, 0.05, 0.065]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#111827', roughness: 0.55 })}
        />
      </mesh>

      {/* Gold inner header pins (InstancedMesh) */}
      <instancedMesh ref={pinsRef} args={[undefined, undefined, pinCount]}>
        <boxGeometry args={[0.016, 0.032, 0.016]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#eab308',
            metalness: 0.92,
            roughness: 0.2,
          })}
        />
      </instancedMesh>

      {/* Brushed silver USB-B port */}
      <mesh position={[-w * 0.42, pcbH * 0.5 + 0.08, -d * 0.18]} castShadow>
        <boxGeometry args={[w * 0.22, 0.16, d * 0.24]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#cbd5e1',
            metalness: 0.9,
            roughness: 0.2,
          })}
        />
      </mesh>

      {/* Black DC barrel jack */}
      <mesh position={[-w * 0.41, pcbH * 0.5 + 0.065, d * 0.27]} castShadow>
        <boxGeometry args={[w * 0.2, 0.13, d * 0.18]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#0f172a', roughness: 0.45 })}
        />
      </mesh>

      {/* 28-pin black ATmega328P DIP IC */}
      <mesh position={[w * 0.14, pcbH * 0.5 + 0.032, d * 0.08]} castShadow>
        <boxGeometry args={[w * 0.46, 0.055, d * 0.16]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#1e293b', roughness: 0.4 })}
        />
      </mesh>
      {/* DIP IC metallic pin rails */}
      <mesh position={[w * 0.14, pcbH * 0.5 + 0.015, d * 0.17]}>
        <boxGeometry args={[w * 0.44, 0.025, 0.02]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#94a3b8', metalness: 0.88, roughness: 0.25 })}
        />
      </mesh>
      <mesh position={[w * 0.14, pcbH * 0.5 + 0.015, -d * 0.01]}>
        <boxGeometry args={[w * 0.44, 0.025, 0.02]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#94a3b8', metalness: 0.88, roughness: 0.25 })}
        />
      </mesh>

      {/* Silver 16MHz crystal */}
      <mesh
        position={[-w * 0.08, pcbH * 0.5 + 0.028, -d * 0.05]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.026, 0.026, 0.14, 16]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#e2e8f0',
            metalness: 0.92,
            roughness: 0.18,
          })}
        />
      </mesh>

      {/* Red tactile reset button */}
      <group position={[-w * 0.36, pcbH * 0.5 + 0.02, -d * 0.36]}>
        <mesh>
          <boxGeometry args={[0.075, 0.03, 0.075]} />
          <meshStandardMaterial
            {...getMatProps({ hologramMode, color: '#cbd5e1', metalness: 0.85, roughness: 0.25 })}
          />
        </mesh>
        <mesh position={[0, 0.022, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.022, 16]} />
          <meshStandardMaterial
            {...getMatProps({ hologramMode, color: '#dc2626', roughness: 0.35 })}
          />
        </mesh>
      </group>

      {/* Glowing ON power LED */}
      <mesh position={[w * 0.28, pcbH * 0.5 + 0.015, -d * 0.18]}>
        <boxGeometry args={[0.035, 0.02, 0.022]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#22c55e',
            emissive: '#22c55e',
            emissiveIntensity: hologramMode ? 0.8 : 1.6 + power * 2.4,
            roughness: 0.2,
          })}
        />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 2. 400-Tie Breadboard
// ---------------------------------------------------------------------------
const BreadboardModel: React.FC<{
  dimensions: [number, number, number];
  hologramMode: boolean;
}> = ({ dimensions, hologramMode }) => {
  const [w, h, d] = dimensions;
  const holesRef = useRef<THREE.InstancedMesh>(null);

  // 30 cols * 10 inner rows + 2 * 25 top/bottom rail holes = 400 tie points
  const holeCount = 400;

  useEffect(() => {
    const mesh = holesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    // Inner 30 columns, 5 rows above trench + 5 rows below trench
    for (let col = 0; col < 30; col++) {
      const x = -w * 0.44 + (col / 29) * (w * 0.88);
      for (let r = 0; r < 5; r++) {
        const zTop = -d * 0.08 - r * (d * 0.048);
        dummy.position.set(x, h * 0.5 + 0.002, zTop);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);

        const zBot = d * 0.08 + r * (d * 0.048);
        dummy.position.set(x, h * 0.5 + 0.002, zBot);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }

    // Top & bottom power rail holes (25 columns * 2 rails * 2 sides = 100)
    for (let col = 0; col < 25; col++) {
      const groupOffset = Math.floor(col / 5) * 0.012;
      const x = -w * 0.4 + (col / 24) * (w * 0.76) + groupOffset;
      const railZs = [-d * 0.42, -d * 0.37, d * 0.37, d * 0.42];
      for (const rz of railZs) {
        dummy.position.set(x, h * 0.5 + 0.002, rz);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, [w, h, d]);

  return (
    <group>
      {/* Matte off-white ABS body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#f1f5f9',
            roughness: 0.65,
            metalness: 0.05,
          })}
        />
      </mesh>

      {/* Central IC trench */}
      <mesh position={[0, h * 0.5 - 0.004, 0]}>
        <boxGeometry args={[w * 0.94, 0.012, d * 0.065]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#cbd5e1', roughness: 0.75 })}
        />
      </mesh>

      {/* Red (+) and Blue (-) power rail stripes */}
      <mesh position={[0, h * 0.5 + 0.001, -d * 0.455]}>
        <boxGeometry args={[w * 0.88, 0.003, 0.012]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#ef4444', roughness: 0.45 })}
        />
      </mesh>
      <mesh position={[0, h * 0.5 + 0.001, -d * 0.335]}>
        <boxGeometry args={[w * 0.88, 0.003, 0.012]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#3b82f6', roughness: 0.45 })}
        />
      </mesh>
      <mesh position={[0, h * 0.5 + 0.001, d * 0.335]}>
        <boxGeometry args={[w * 0.88, 0.003, 0.012]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#ef4444', roughness: 0.45 })}
        />
      </mesh>
      <mesh position={[0, h * 0.5 + 0.001, d * 0.455]}>
        <boxGeometry args={[w * 0.88, 0.003, 0.012]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#3b82f6', roughness: 0.45 })}
        />
      </mesh>

      {/* 400 dark tie-point holes */}
      <instancedMesh ref={holesRef} args={[undefined, undefined, holeCount]}>
        <boxGeometry args={[0.018, 0.008, 0.018]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#0f172a', roughness: 0.9 })}
        />
      </instancedMesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 3. LED (Translucent Epoxy Dome + Glowing Die + Silver Legs)
// ---------------------------------------------------------------------------
const LedModel: React.FC<{
  part: PartNode;
  hologramMode: boolean;
  power: number;
}> = ({ part, hologramMode, power }) => {
  const radius = Math.max(0.05, part.dimensions[0]);
  const height = Math.max(0.1, part.dimensions[2] || part.dimensions[1] || 0.14);

  return (
    <group>
      {/* Translucent physical epoxy dome */}
      <mesh position={[0, height * 0.15, 0]} castShadow>
        <cylinderGeometry args={[radius * 0.82, radius * 0.82, height * 0.75, 24]} />
        {hologramMode ? (
          <meshStandardMaterial {...getMatProps({ hologramMode: true, color: part.color })} />
        ) : (
          <meshPhysicalMaterial
            color={part.color}
            clearcoat={1}
            roughness={0.1}
            transmission={0.45}
            ior={1.5}
            thickness={0.12}
            transparent
            opacity={0.88}
            emissive={part.color}
            emissiveIntensity={power * 0.8}
          />
        )}
      </mesh>
      <mesh position={[0, height * 0.52, 0]} castShadow>
        <sphereGeometry args={[radius * 0.82, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {hologramMode ? (
          <meshStandardMaterial {...getMatProps({ hologramMode: true, color: part.color })} />
        ) : (
          <meshPhysicalMaterial
            color={part.color}
            clearcoat={1}
            roughness={0.1}
            transmission={0.45}
            ior={1.5}
            thickness={0.12}
            transparent
            opacity={0.88}
            emissive={part.color}
            emissiveIntensity={power * 0.8}
          />
        )}
      </mesh>

      {/* Base rim */}
      <mesh position={[0, -height * 0.22, 0]} castShadow>
        <cylinderGeometry args={[radius, radius, height * 0.14, 24]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: part.color,
            roughness: 0.25,
            transparent: !hologramMode,
            opacity: 0.9,
          })}
        />
      </mesh>

      {/* Inner glowing die */}
      <mesh position={[0, height * 0.18, 0]}>
        <boxGeometry args={[radius * 0.45, height * 0.28, radius * 0.45]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: part.color,
            emissive: part.color,
            emissiveIntensity: hologramMode ? 0.8 : power * 4.5,
            roughness: 0.2,
          })}
        />
      </mesh>

      {/* 2 silver metallic legs */}
      <mesh position={[-radius * 0.3, -height * 0.58, 0]}>
        <cylinderGeometry args={[0.009, 0.009, height * 0.65, 10]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#cbd5e1',
            metalness: 0.92,
            roughness: 0.2,
          })}
        />
      </mesh>
      <mesh position={[radius * 0.3, -height * 0.54, 0]}>
        <cylinderGeometry args={[0.009, 0.009, height * 0.56, 10]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#cbd5e1',
            metalness: 0.92,
            roughness: 0.2,
          })}
        />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 4. 220-Ohm Resistor
// ---------------------------------------------------------------------------
const ResistorModel: React.FC<{
  dimensions: [number, number, number];
  hologramMode: boolean;
}> = ({ dimensions, hologramMode }) => {
  const r = Math.max(0.03, dimensions[0]);
  const len = Math.max(0.18, dimensions[2] || dimensions[1] || 0.24);
  const bodyLen = len * 0.62;

  const bands: Array<{ y: number; color: string; metalness?: number }> = [
    { y: bodyLen * 0.26, color: '#dc2626' }, // Red (2)
    { y: bodyLen * 0.08, color: '#dc2626' }, // Red (2)
    { y: -bodyLen * 0.1, color: '#78350f' }, // Brown (x10)
    { y: -bodyLen * 0.3, color: '#eab308', metalness: 0.85 }, // Gold (+/-5%)
  ];

  return (
    <group>
      {/* Tan ceramic body */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[r * 0.88, r * 0.88, bodyLen, 20]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#e6ccb2', roughness: 0.55 })}
        />
      </mesh>
      {/* Ceramic end caps */}
      <mesh position={[0, bodyLen * 0.44, 0]} castShadow>
        <cylinderGeometry args={[r, r * 0.92, bodyLen * 0.16, 20]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#e6ccb2', roughness: 0.55 })}
        />
      </mesh>
      <mesh position={[0, -bodyLen * 0.44, 0]} castShadow>
        <cylinderGeometry args={[r * 0.92, r, bodyLen * 0.16, 20]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#e6ccb2', roughness: 0.55 })}
        />
      </mesh>

      {/* 4 Color-code rings */}
      {bands.map((band, i) => (
        <mesh key={i} position={[0, band.y, 0]}>
          <cylinderGeometry args={[r * 0.91, r * 0.91, bodyLen * 0.09, 20]} />
          <meshStandardMaterial
            {...getMatProps({
              hologramMode,
              color: band.color,
              metalness: band.metalness ?? 0.1,
              roughness: band.metalness ? 0.25 : 0.45,
            })}
          />
        </mesh>
      ))}

      {/* Silver bent leads */}
      <mesh position={[0, bodyLen * 0.65, 0]}>
        <cylinderGeometry args={[r * 0.22, r * 0.22, len * 0.35, 10]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#cbd5e1', metalness: 0.92, roughness: 0.2 })}
        />
      </mesh>
      <mesh position={[0, -bodyLen * 0.65, 0]}>
        <cylinderGeometry args={[r * 0.22, r * 0.22, len * 0.35, 10]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#cbd5e1', metalness: 0.92, roughness: 0.2 })}
        />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 5. SG90 Micro Servo (Translucent Blue Casing + Rotating 3-Arm Horn)
// ---------------------------------------------------------------------------
const ServoSg90Model: React.FC<{
  dimensions: [number, number, number];
  hologramMode: boolean;
  angleDeg?: number;
}> = ({ dimensions, hologramMode, angleDeg }) => {
  const [w, h, d] = dimensions;
  const hornRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const horn = hornRef.current;
    if (!horn) return;
    const clampedDelta = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-10 * clampedDelta);
    const targetRad = THREE.MathUtils.degToRad(angleDeg ?? 0);
    horn.rotation.y = THREE.MathUtils.lerp(horn.rotation.y, targetRad, alpha);
  });

  return (
    <group>
      {/* Translucent blue main casing */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h * 0.78, d]} />
        {hologramMode ? (
          <meshStandardMaterial {...getMatProps({ hologramMode: true, color: '#0284c7' })} />
        ) : (
          <meshPhysicalMaterial
            color="#0284c7"
            transmission={0.3}
            roughness={0.22}
            clearcoat={0.6}
            ior={1.45}
            transparent
            opacity={0.92}
          />
        )}
      </mesh>

      {/* Mounting flange tabs */}
      <mesh position={[0, h * 0.15, 0]} castShadow>
        <boxGeometry args={[w * 1.28, h * 0.08, d * 0.95]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#0369a1', roughness: 0.35 })}
        />
      </mesh>

      {/* Top gear housing */}
      <mesh position={[w * 0.22, h * 0.44, 0]} castShadow>
        <cylinderGeometry args={[d * 0.42, d * 0.42, h * 0.18, 24]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#0284c7', roughness: 0.3 })}
        />
      </mesh>
      <mesh position={[0, h * 0.41, 0]} castShadow>
        <cylinderGeometry args={[d * 0.22, d * 0.22, h * 0.12, 16]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#0284c7', roughness: 0.3 })}
        />
      </mesh>

      {/* Output spline shaft + White 3-arm servo horn */}
      <group ref={hornRef} position={[w * 0.22, h * 0.56, 0]}>
        <mesh>
          <cylinderGeometry args={[d * 0.14, d * 0.14, h * 0.08, 16]} />
          <meshStandardMaterial
            {...getMatProps({ hologramMode, color: '#f8fafc', roughness: 0.35 })}
          />
        </mesh>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((rot, idx) => (
          <group key={idx} rotation={[0, rot, 0]}>
            <mesh position={[w * 0.18, 0.015, 0]} castShadow>
              <boxGeometry args={[w * 0.34, 0.025, d * 0.18]} />
              <meshStandardMaterial
                {...getMatProps({ hologramMode, color: '#f8fafc', roughness: 0.35 })}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------
// 6. HC-SR04 Ultrasonic Sensor
// ---------------------------------------------------------------------------
const UltrasonicHcsr04Model: React.FC<{
  dimensions: [number, number, number];
  hologramMode: boolean;
}> = ({ dimensions, hologramMode }) => {
  const [w, h, d] = dimensions;
  const transducerR = Math.min(h * 0.42, w * 0.2);

  return (
    <group>
      {/* Blue PCB */}
      <mesh position={[0, 0, -d * 0.25]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d * 0.16]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#0369a1', roughness: 0.38, metalness: 0.15 })}
        />
      </mesh>

      {/* 2 brushed-aluminum cylindrical acoustic transducers */}
      {[-w * 0.26, w * 0.26].map((xPos, idx) => (
        <group key={idx} position={[xPos, 0, d * 0.1]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[transducerR, transducerR, d * 0.55, 28]} />
            <meshStandardMaterial
              {...getMatProps({
                hologramMode,
                color: '#cbd5e1',
                metalness: 0.9,
                roughness: 0.22,
              })}
            />
          </mesh>
          {/* Dark inner acoustic mesh */}
          <mesh position={[0, 0, d * 0.276]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[transducerR * 0.8, transducerR * 0.8, 0.01, 24]} />
            <meshStandardMaterial
              {...getMatProps({ hologramMode, color: '#0f172a', roughness: 0.85 })}
            />
          </mesh>
        </group>
      ))}

      {/* 4MHz crystal */}
      <mesh position={[0, h * 0.26, -d * 0.14]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, w * 0.14, 14]} />
        <meshStandardMaterial
          {...getMatProps({ hologramMode, color: '#e2e8f0', metalness: 0.9, roughness: 0.2 })}
        />
      </mesh>

      {/* 4 gold header pins */}
      {[-0.12, -0.04, 0.04, 0.12].map((xOff, idx) => (
        <mesh key={idx} position={[xOff * w * 1.4, -h * 0.55, -d * 0.25]}>
          <boxGeometry args={[0.018, h * 0.22, 0.018]} />
          <meshStandardMaterial
            {...getMatProps({
              hologramMode,
              color: '#eab308',
              metalness: 0.92,
              roughness: 0.2,
            })}
          />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 7. Rocket Thruster / De Laval Bell Nozzle (LatheGeometry + Cooling Rings)
// ---------------------------------------------------------------------------
const RocketThrusterModel: React.FC<{
  dimensions: [number, number, number];
  hologramMode: boolean;
  power: number;
}> = ({ dimensions, hologramMode, power }) => {
  const [rTop, rBot, height] = dimensions;
  const rThroat = Math.max(0.08, rTop);
  const rExit = Math.max(rThroat * 1.4, rBot);
  const h = Math.max(0.4, height);

  const nozzleGeometry = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = bottom exit, 1 = top throat/manifold
      const y = -h * 0.5 + t * h;
      // Parabolic De Laval contour
      let r: number;
      if (t < 0.78) {
        const bellT = 1 - t / 0.78; // 0 at throat, 1 at exit
        r = rThroat + (rExit - rThroat) * Math.pow(bellT, 0.62);
      } else {
        const convT = (t - 0.78) / 0.22;
        r = rThroat * (1 + 0.28 * convT);
      }
      pts.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(pts, 40);
  }, [rThroat, rExit, h]);

  useEffect(() => {
    return () => nozzleGeometry.dispose();
  }, [nozzleGeometry]);

  const ringHeights = [h * 0.28, h * 0.14, 0, -h * 0.18];

  return (
    <group>
      {/* Parabolic De Laval bell nozzle */}
      <mesh geometry={nozzleGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#94a3b8',
            metalness: 0.92,
            roughness: 0.22,
            side: THREE.DoubleSide,
          })}
        />
      </mesh>

      {/* Copper / titanium regenerative cooling rings */}
      {ringHeights.map((ry, idx) => {
        const t = (ry + h * 0.5) / h;
        const bellT = Math.max(0, 1 - t / 0.78);
        const ringR =
          t < 0.78
            ? rThroat + (rExit - rThroat) * Math.pow(bellT, 0.62)
            : rThroat * 1.15;
        return (
          <mesh key={idx} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[ringR + 0.015, 0.022, 12, 36]} />
            <meshStandardMaterial
              {...getMatProps({
                hologramMode,
                color: idx % 2 === 0 ? '#d97706' : '#b45309',
                metalness: 0.88,
                roughness: 0.25,
              })}
            />
          </mesh>
        );
      })}

      {/* Glowing inner throat plasma core */}
      {power > 0.02 && (
        <mesh position={[0, h * 0.22, 0]}>
          <cylinderGeometry args={[rThroat * 0.72, rThroat * 0.9, h * 0.25, 24]} />
          <meshStandardMaterial
            {...getMatProps({
              hologramMode,
              color: '#fb923c',
              emissive: '#f97316',
              emissiveIntensity: hologramMode ? 0.8 : power * 3.5,
              roughness: 0.2,
            })}
          />
        </mesh>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 8. Wheel & Tire (Rubber Torus + 5-Spoke Alloy Rim spinning at RPM)
// ---------------------------------------------------------------------------
const WheelModel: React.FC<{
  dimensions: [number, number, number];
  hologramMode: boolean;
  rpm?: number;
}> = ({ dimensions, hologramMode, rpm }) => {
  const outerR = Math.max(0.15, dimensions[0]);
  const width = Math.max(0.1, dimensions[2] || 0.22);
  const tubeR = outerR * 0.24;
  const rimR = outerR - tubeR * 0.85;
  const wheelRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const wheel = wheelRef.current;
    if (!wheel || !rpm) return;
    const clampedDelta = Math.min(delta, 0.1);
    wheel.rotation.y += ((rpm * Math.PI * 2) / 60) * clampedDelta;
  });

  return (
    <group ref={wheelRef}>
      {/* Black rubber torus tire (in XZ plane around Y axis) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[outerR - tubeR, tubeR, 18, 40]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#111827',
            roughness: 0.85,
            metalness: 0.05,
          })}
        />
      </mesh>

      {/* Outer alloy rim barrel */}
      <mesh castShadow>
        <cylinderGeometry args={[rimR, rimR, width * 0.72, 28, 1, true]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#cbd5e1',
            metalness: 0.9,
            roughness: 0.2,
            side: THREE.DoubleSide,
          })}
        />
      </mesh>

      {/* Center hub */}
      <mesh castShadow>
        <cylinderGeometry args={[rimR * 0.28, rimR * 0.28, width * 0.78, 20]} />
        <meshStandardMaterial
          {...getMatProps({
            hologramMode,
            color: '#94a3b8',
            metalness: 0.92,
            roughness: 0.18,
          })}
        />
      </mesh>

      {/* 5-spoke metallic alloy rim */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
          <mesh position={[rimR * 0.5, 0, 0]} castShadow>
            <boxGeometry args={[rimR * 0.85, width * 0.24, rimR * 0.16]} />
            <meshStandardMaterial
              {...getMatProps({
                hologramMode,
                color: '#e2e8f0',
                metalness: 0.9,
                roughness: 0.2,
              })}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------
// 9. Fallback PBR Part with Trim Details
// ---------------------------------------------------------------------------
const FallbackPbrModel: React.FC<{
  part: PartNode;
  hologramMode: boolean;
  power: number;
}> = ({ part, hologramMode, power }) => {
  const [d0, d1, d2] = part.dimensions;
  const matProps = getMatProps({
    hologramMode,
    color: part.color,
    metalness: part.metalness ?? 0.35,
    roughness: part.roughness ?? 0.45,
    emissive: part.emissive ?? '#000000',
    emissiveIntensity: (part.emissive ? 0.45 : 0) + power * 1.2,
  });

  const trimProps = getMatProps({
    hologramMode,
    color: '#94a3b8',
    metalness: 0.85,
    roughness: 0.25,
  });

  switch (part.shape) {
    case 'cylinder':
      return (
        <group>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[d0, d1, d2, 32]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Metallic end-cap trim rings */}
          <mesh position={[0, d2 * 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[d0 * 0.98, Math.max(0.012, d0 * 0.05), 10, 28]} />
            <meshStandardMaterial {...trimProps} />
          </mesh>
          <mesh position={[0, -d2 * 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[d1 * 0.98, Math.max(0.012, d1 * 0.05), 10, 28]} />
            <meshStandardMaterial {...trimProps} />
          </mesh>
        </group>
      );
    case 'cone':
      return (
        <group>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[d0, d1 || d2, 32]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, -(d1 || d2) * 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[d0 * 0.98, Math.max(0.015, d0 * 0.05), 10, 28]} />
            <meshStandardMaterial {...trimProps} />
          </mesh>
        </group>
      );
    case 'sphere':
      return (
        <group>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[d0, 32, 32]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[d0 * 1.01, Math.max(0.01, d0 * 0.04), 10, 32]} />
            <meshStandardMaterial {...trimProps} />
          </mesh>
        </group>
      );
    case 'torus':
      return (
        <mesh castShadow receiveShadow>
          <torusGeometry args={[d0, d1, 18, 48]} />
          <meshStandardMaterial {...matProps} />
        </mesh>
      );
    case 'pcb':
    case 'breadboard':
    case 'box':
    default:
      return (
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[d0, d1, d2]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Subtle top chamfer/trim plate */}
          <mesh position={[0, d1 * 0.5 + 0.003, 0]}>
            <boxGeometry args={[d0 * 0.92, 0.006, d2 * 0.92]} />
            <meshStandardMaterial {...trimProps} />
          </mesh>
        </group>
      );
  }
};

// ---------------------------------------------------------------------------
// Main Dispatcher
// ---------------------------------------------------------------------------
export const RealisticPartMesh: React.FC<RealisticPartMeshProps> = ({
  part,
  hologramMode,
  power,
  angleDeg,
  rpm,
}) => {
  const id = (part.catalogType || part.id).toLowerCase();

  if (id.includes('arduino-uno') || id.includes('uno-pcb') || id.includes('arduino-pcb')) {
    return (
      <ArduinoUnoModel
        dimensions={part.dimensions}
        hologramMode={hologramMode}
        power={power}
      />
    );
  }

  if (id.includes('breadboard-400') || id.includes('breadboard')) {
    return (
      <BreadboardModel
        dimensions={part.dimensions}
        hologramMode={hologramMode}
      />
    );
  }

  if (id.startsWith('led-') || id.includes('-led')) {
    return (
      <LedModel
        part={part}
        hologramMode={hologramMode}
        power={power}
      />
    );
  }

  if (id.startsWith('resistor-') || id.includes('resistor')) {
    return (
      <ResistorModel
        dimensions={part.dimensions}
        hologramMode={hologramMode}
      />
    );
  }

  if (id.includes('servo-sg90') || id.includes('micro-servo')) {
    return (
      <ServoSg90Model
        dimensions={part.dimensions}
        hologramMode={hologramMode}
        angleDeg={angleDeg}
      />
    );
  }

  if (id.includes('ultrasonic-hcsr04') || id.includes('hcsr04')) {
    return (
      <UltrasonicHcsr04Model
        dimensions={part.dimensions}
        hologramMode={hologramMode}
      />
    );
  }

  if (id.includes('rocket-thruster') || id.includes('bell-nozzle')) {
    return (
      <RocketThrusterModel
        dimensions={part.dimensions}
        hologramMode={hologramMode}
        power={power}
      />
    );
  }

  if (id.startsWith('wheel-') || id.includes('wheel-rubber')) {
    return (
      <WheelModel
        dimensions={part.dimensions}
        hologramMode={hologramMode}
        rpm={rpm}
      />
    );
  }

  return (
    <FallbackPbrModel
      part={part}
      hologramMode={hologramMode}
      power={power}
    />
  );
};

export default RealisticPartMesh;
