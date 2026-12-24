export type PartShape =
  | 'box'
  | 'cylinder'
  | 'cone'
  | 'sphere'
  | 'torus'
  | 'pcb'
  | 'breadboard';

export interface SnapPort {
  id: string;
  label: string;
  localPos: [number, number, number];
  kind: 'electrical' | 'mechanical' | 'fluid' | 'voxel';
}

export interface PartNode {
  id: string;
  name: string;
  category: string;
  shape: PartShape;
  /** [width/radiusTop, height/radiusBottom, depth/height] depending on shape */
  dimensions: [number, number, number];
  color: string;
  metalness?: number;
  roughness?: number;
  emissive?: string;
  /** Assembled local position */
  position: [number, number, number];
  /** Euler rotation in radians */
  rotation?: [number, number, number];
  /** Displacement vector applied at 100% Split-Bomb exploded view */
  explodeVector: [number, number, number];
  ports?: SnapPort[];
  specs: Record<string, string>;
}

export interface PartConnection {
  id: string;
  fromPart: string;
  fromOffset: [number, number, number];
  toPart: string;
  toOffset: [number, number, number];
  color: string;
  label?: string;
}

export type WorkbenchDomain = 'electronics' | 'aerospace' | 'automotive' | 'voxel';

export interface AssemblyDefinition {
  id: string;
  name: string;
  domain: WorkbenchDomain;
  description: string;
  parts: PartNode[];
  connections?: PartConnection[];
}

export type GestureMode = 'IDLE' | 'PINCH' | 'ORBIT' | 'SPLIT_BOMB' | 'POINT';

export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
}

export interface HandGestureState {
  mode: GestureMode;
  handsDetected: number;
  /** Normalized device coordinates (-1..1) for 3D raycasting */
  pointerNDC: { x: number; y: number } | null;
  /** Two-hand spread factor 0..1 when in SPLIT_BOMB mode */
  splitTarget: number | null;
  /** Incremental palm movement for ORBIT mode */
  orbitDelta: { dx: number; dy: number } | null;
  confidence: number;
}

