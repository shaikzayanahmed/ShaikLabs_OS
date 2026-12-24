import RAPIER from '@dimforge/rapier3d-compat';
import {
  AssemblyDefinition,
  PartNode,
  PartSimulationOutput,
  SimulationState,
} from '../types/universal';

interface GraphEdge {
  connectionId: string;
  neighborId: string;
  localPortId?: string;
  neighborPortId?: string;
}

interface PropagatedSignal {
  power: number;
  hasGround: boolean;
  hasFuel: boolean;
  hasIgnition: boolean;
  potentiometerConnected: boolean;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function normalizePort(portId?: string): string {
  return (portId ?? '').trim().toUpperCase();
}

function getPartIdentifier(part: PartNode): string {
  return (part.catalogType ?? part.id).toLowerCase();
}

function isMcuPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return id.includes('arduino') || id.includes('esp32');
}

function isBatteryPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return id.startsWith('battery-9v') || id.includes('battery');
}

function isPotentiometerPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return id.startsWith('potentiometer') || id.includes('potentiometer');
}

function isButtonPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return id.startsWith('push-button') || id.includes('button');
}

function isPropellantTankPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return id.startsWith('propellant-tank') || id.includes('propellant') || id.includes('tank');
}

function isLedPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return id.startsWith('led-') || part.id.toLowerCase().startsWith('led-');
}

function isServoOrArmPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return (
    id.startsWith('servo-sg90') ||
    id.startsWith('robot-arm-link') ||
    part.id.toLowerCase().includes('servo')
  );
}

function isMotorOrWheelPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return (
    id.startsWith('dc-motor') ||
    id.startsWith('wheel-rubber') ||
    part.id.toLowerCase().includes('motor') ||
    part.id.toLowerCase().startsWith('wheel')
  );
}

function isRocketThrusterPart(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return (
    id.startsWith('rocket-thruster') ||
    part.id.toLowerCase().includes('thruster') ||
    part.id.toLowerCase().includes('nozzle')
  );
}

function isPassiveConductor(part: PartNode): boolean {
  const id = getPartIdentifier(part);
  return (
    id.includes('resistor') ||
    id.includes('breadboard') ||
    id.includes('inverter') ||
    id.includes('wire')
  );
}

function resolveMcuPortPower(
  portId: string | undefined,
  neighborId: string,
  pinStates: Record<number, number>
): { power: number; isGround: boolean } {
  const port = normalizePort(portId);

  if (port === 'D13') {
    return { power: clamp01((pinStates[13] ?? 0) / 255), isGround: false };
  }
  if (port === 'D9') {
    return { power: clamp01((pinStates[9] ?? 0) / 255), isGround: false };
  }
  if (port === 'D5') {
    return { power: clamp01((pinStates[5] ?? 0) / 255), isGround: false };
  }
  if (port === '5V' || port === '3V3') {
    return { power: 1, isGround: false };
  }
  if (port === 'GND') {
    return { power: 0, isGround: true };
  }

  // Fallback for legacy built-in assemblies without explicit port IDs
  const lowerNeighbor = neighborId.toLowerCase();
  if (lowerNeighbor === 'led-d13') {
    return { power: clamp01((pinStates[13] ?? 0) / 255), isGround: false };
  }
  if (lowerNeighbor === 'led-d9') {
    return { power: clamp01((pinStates[9] ?? 0) / 255), isGround: false };
  }
  if (lowerNeighbor.includes('servo')) {
    const pwm9 = clamp01((pinStates[9] ?? 0) / 255);
    return { power: pwm9 > 0 ? pwm9 : 1, isGround: false };
  }
  if (lowerNeighbor.includes('breadboard')) {
    return { power: 0, isGround: true };
  }

  return { power: 0, isGround: false };
}

function resolveBatteryPortPower(portId: string | undefined): {
  power: number;
  isGround: boolean;
} {
  const port = normalizePort(portId);
  if (port === 'GND' || port === 'NEG' || port === '-') {
    return { power: 0, isGround: true };
  }
  if (port === 'VCC' || port === 'POS' || port === '+' || port === '9V' || port === '5V' || port === '') {
    return { power: 1, isGround: false };
  }
  return { power: 0, isGround: false };
}

/**
 * Evaluates electrical, mechanical, and propulsion behavior for an arbitrary
 * modular assembly graph given MCU pin states and environment sensor inputs.
 */
export function evaluateUniversalSimulation(
  assembly: AssemblyDefinition,
  pinStates: Record<number, number>,
  sensorValues: { distanceCm: number; potValue: number; buttonPressed: boolean }
): SimulationState {
  const partMap = new Map<string, PartNode>();
  const adjacency = new Map<string, GraphEdge[]>();

  for (const part of assembly.parts) {
    partMap.set(part.id, part);
    adjacency.set(part.id, []);
  }

  const connections = assembly.connections ?? [];
  for (const conn of connections) {
    if (!partMap.has(conn.fromPart) || !partMap.has(conn.toPart)) continue;
    adjacency.get(conn.fromPart)!.push({
      connectionId: conn.id,
      neighborId: conn.toPart,
      localPortId: conn.fromPortId,
      neighborPortId: conn.toPortId,
    });
    adjacency.get(conn.toPart)!.push({
      connectionId: conn.id,
      neighborId: conn.fromPart,
      localPortId: conn.toPortId,
      neighborPortId: conn.fromPortId,
    });
  }

  const normalizedPot = clamp01(
    sensorValues.potValue > 1 ? sensorValues.potValue / 1023 : sensorValues.potValue
  );

  const signals = new Map<string, PropagatedSignal>();
  for (const part of assembly.parts) {
    signals.set(part.id, {
      power: 0,
      hasGround: false,
      hasFuel: isPropellantTankPart(part),
      hasIgnition: false,
      potentiometerConnected: isPotentiometerPart(part),
    });
  }

  // Seed direct outputs from voltage / fuel / sensor sources along incident edges
  const queue: string[] = [];
  const enqueueIfImproved = (
    targetId: string,
    incomingPower: number,
    isGround: boolean,
    isFuel: boolean,
    isIgnition: boolean,
    fromPot: boolean
  ) => {
    const state = signals.get(targetId);
    if (!state) return;

    let changed = false;
    if (incomingPower > state.power) {
      state.power = incomingPower;
      changed = true;
    }
    if (isGround && !state.hasGround) {
      state.hasGround = true;
      changed = true;
    }
    if (isFuel && !state.hasFuel) {
      state.hasFuel = true;
      changed = true;
    }
    if (isIgnition && !state.hasIgnition) {
      state.hasIgnition = true;
      changed = true;
    }
    if (fromPot && !state.potentiometerConnected) {
      state.potentiometerConnected = true;
      changed = true;
    }

    if (changed) {
      queue.push(targetId);
    }
  };

  for (const part of assembly.parts) {
    const edges = adjacency.get(part.id) ?? [];

    if (isMcuPart(part)) {
      let mcuMaxPower = 0;
      for (const edge of edges) {
        const { power, isGround } = resolveMcuPortPower(
          edge.localPortId,
          edge.neighborId,
          pinStates
        );
        mcuMaxPower = Math.max(mcuMaxPower, power);
        const neighborPort = normalizePort(edge.neighborPortId);
        const isIgnition = neighborPort === 'IGNITE' && power > 0;
        const isFuel = neighborPort === 'FUEL_IN';
        enqueueIfImproved(edge.neighborId, power, isGround, isFuel, isIgnition, false);
      }
      signals.get(part.id)!.power = Math.max(signals.get(part.id)!.power, mcuMaxPower > 0 ? 1 : 0);
    } else if (isBatteryPart(part)) {
      signals.get(part.id)!.power = 1;
      for (const edge of edges) {
        const { power, isGround } = resolveBatteryPortPower(edge.localPortId);
        const neighborPort = normalizePort(edge.neighborPortId);
        const isIgnition = neighborPort === 'IGNITE' && power > 0;
        enqueueIfImproved(edge.neighborId, power, isGround, false, isIgnition, false);
      }
    } else if (isPropellantTankPart(part)) {
      signals.get(part.id)!.hasFuel = true;
      for (const edge of edges) {
        enqueueIfImproved(edge.neighborId, 0, false, true, false, false);
      }
    } else if (isPotentiometerPart(part)) {
      for (const edge of edges) {
        enqueueIfImproved(edge.neighborId, normalizedPot, false, false, false, true);
      }
    }
  }

  // Propagate through passive conductors, gated buttons, and potentiometers
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentPart = partMap.get(currentId);
    const currentSignal = signals.get(currentId);
    if (!currentPart || !currentSignal) continue;

    // Only pass-through components forward signals to neighbors
    const canConduct =
      isPassiveConductor(currentPart) ||
      isPotentiometerPart(currentPart) ||
      (isButtonPart(currentPart) && sensorValues.buttonPressed);

    if (!canConduct) continue;

    const outgoingPower = isPotentiometerPart(currentPart)
      ? clamp01(currentSignal.power * normalizedPot)
      : currentSignal.power;

    for (const edge of adjacency.get(currentId) ?? []) {
      const neighborPort = normalizePort(edge.neighborPortId);
      const isIgnition = neighborPort === 'IGNITE' && outgoingPower > 0;
      const isFuel = currentSignal.hasFuel || neighborPort === 'FUEL_IN';
      enqueueIfImproved(
        edge.neighborId,
        outgoingPower,
        currentSignal.hasGround,
        isFuel,
        isIgnition,
        currentSignal.potentiometerConnected
      );
    }
  }

  const partOutputs: Record<string, PartSimulationOutput> = {};
  const warnings: string[] = [];

  for (const part of assembly.parts) {
    const sig = signals.get(part.id) ?? {
      power: 0,
      hasGround: false,
      hasFuel: false,
      hasIgnition: false,
      potentiometerConnected: false,
    };

    let power = clamp01(sig.power);

    // Legacy built-in ID fallback (even if unlinked or partially wired)
    if (part.id === 'led-d13') {
      power = Math.max(power, clamp01((pinStates[13] ?? 0) / 255));
    } else if (part.id === 'led-d9') {
      power = Math.max(power, clamp01((pinStates[9] ?? 0) / 255));
    }

    const output: PartSimulationOutput = { power };

    if (isLedPart(part)) {
      output.power = power;
    } else if (isServoOrArmPart(part)) {
      const pwm9 = clamp01((pinStates[9] ?? 0) / 255);
      const effectiveSignal = sig.potentiometerConnected
        ? normalizedPot
        : pwm9 > 0
          ? pwm9
          : power;
      output.power = effectiveSignal;
      output.angleDeg = Math.round(effectiveSignal * 180);
    } else if (isMotorOrWheelPart(part)) {
      output.rpm = Math.round(power * 300);
    } else if (isRocketThrusterPart(part)) {
      const edges = adjacency.get(part.id) ?? [];
      const hasFuelPort = edges.some((e) => normalizePort(e.localPortId) === 'FUEL_IN');
      const hasIgnitePort = edges.some((e) => normalizePort(e.localPortId) === 'IGNITE');
      const thrusterActive =
        power > 0 && (sig.hasIgnition || sig.hasFuel || hasIgnitePort || hasFuelPort);

      output.power = thrusterActive ? power : 0;
      output.thrust = thrusterActive ? power : 0;

      if (power > 0 && !sig.hasFuel && !hasFuelPort) {
        warnings.push(`${part.name}: ignition power detected without propellant supply.`);
      }
    }

    partOutputs[part.id] = output;
  }

  const activeWireIds: string[] = [];
  for (const conn of connections) {
    const fromPower = partOutputs[conn.fromPart]?.power ?? 0;
    const toPower = partOutputs[conn.toPart]?.power ?? 0;
    if (fromPower > 0 || toPower > 0) {
      activeWireIds.push(conn.id);
    }
  }

  return {
    partOutputs,
    activeWireIds,
    warnings,
  };
}

export interface DeskPhysicsWorld {
  step: (
    dt: number
  ) => Record<
    string,
    {
      position: [number, number, number];
      quaternion: [number, number, number, number];
    }
  >;
  dispose: () => void;
}

function eulerToQuaternion(
  rx: number,
  ry: number,
  rz: number
): { x: number; y: number; z: number; w: number } {
  const c1 = Math.cos(rx / 2);
  const c2 = Math.cos(ry / 2);
  const c3 = Math.cos(rz / 2);
  const s1 = Math.sin(rx / 2);
  const s2 = Math.sin(ry / 2);
  const s3 = Math.sin(rz / 2);

  return {
    x: s1 * c2 * c3 + c1 * s2 * s3,
    y: c1 * s2 * c3 - s1 * c2 * s3,
    z: c1 * c2 * s3 + s1 * s2 * c3,
    w: c1 * c2 * c3 - s1 * s2 * s3,
  };
}

/**
 * Creates a deterministic Rapier3D WASM rigid-body physics world for all parts on the AR desk.
 */
export function createDeskPhysicsWorld(parts: PartNode[]): DeskPhysicsWorld {
  let ready = false;
  let disposed = false;
  let world: RAPIER.World | null = null;
  const partBodies = new Map<string, RAPIER.RigidBody>();

  void RAPIER.init()
    .then(() => {
      if (disposed) return;

      const rapierWorld = new RAPIER.World({ x: 0, y: -9.81, z: 0 });

      const floorBody = rapierWorld.createRigidBody(
        RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.25, 0)
      );
      rapierWorld.createCollider(RAPIER.ColliderDesc.cuboid(50, 0.25, 50), floorBody);

      for (const part of parts) {
        const [w, h, d] = part.dimensions;
        const hx = Math.max(0.01, Math.abs(w) / 2);
        const hy = Math.max(0.01, Math.abs(h) / 2);
        const hz = Math.max(0.01, Math.abs(d) / 2);
        const volume = Math.max(0.001, Math.abs(w * h * d));

        const bodyDesc = RAPIER.RigidBodyDesc.dynamic().setTranslation(
          part.position[0],
          part.position[1],
          part.position[2]
        );

        if (part.rotation) {
          bodyDesc.setRotation(
            eulerToQuaternion(part.rotation[0], part.rotation[1], part.rotation[2])
          );
        }

        const body = rapierWorld.createRigidBody(bodyDesc);
        const colliderDesc = RAPIER.ColliderDesc.cuboid(hx, hy, hz).setMass(
          Math.max(0.1, volume * 10)
        );
        rapierWorld.createCollider(colliderDesc, body);
        partBodies.set(part.id, body);
      }

      world = rapierWorld;
      ready = true;
    })
    .catch((err) => {
      console.error('Failed to initialize Rapier3D physics:', err);
    });

  return {
    step(dt: number) {
      if (!ready || disposed || !world) {
        return {};
      }

      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      if (clampedDt > 0) {
        world.timestep = clampedDt;
        world.step();
      }

      const transforms: Record<
        string,
        {
          position: [number, number, number];
          quaternion: [number, number, number, number];
        }
      > = {};

      for (const [id, body] of partBodies.entries()) {
        const t = body.translation();
        const r = body.rotation();
        transforms[id] = {
          position: [t.x, t.y, t.z],
          quaternion: [r.x, r.y, r.z, r.w],
        };
      }

      return transforms;
    },
    dispose() {
      disposed = true;
      ready = false;
      partBodies.clear();
      if (world) {
        world.free();
        world = null;
      }
    },
  };
}
