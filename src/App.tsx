import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bomb,
  Box,
  Cable,
  Camera,
  CameraOff,
  Car,
  Code2,
  Cpu,
  Eye,
  Flame,
  Hand,
  HelpCircle,
  Home,
  Layers,
  Mic,
  MicOff,
  PackagePlus,
  Rocket,
  Sparkles,
  Trash2,
} from 'lucide-react';
import ARCameraLayer from './components/ARCameraLayer';
import { CatalogDrawer } from './components/CatalogDrawer';
import { CodeWorkbenchModal } from './components/CodeWorkbenchModal';
import { GestureGuideModal } from './components/GestureGuideModal';
import { LaunchpadView } from './components/LaunchpadView';
import { MinecraftHotbar } from './components/MinecraftHotbar';
import { SpatialWorkbench3D, type PhysicsTransform, type PortSelection } from './components/SpatialWorkbench3D';
import { BUILT_IN_ASSEMBLIES, createVoxelPart } from './data/assemblies';
import {
  CATALOG_ITEMS,
  createCustomGltfPart,
  createPartFromCatalog,
  type CatalogItem,
} from './data/catalog';
import { ARDUINO_PRESETS, createArduinoRunner, type ArduinoRunner } from './engine/arduinoSim';
import { createDeskPhysicsWorld, evaluateUniversalSimulation } from './engine/universalSim';
import {
  createVoiceController,
  type VoiceCommandResult,
  type VoiceController,
  type VoiceStatus,
} from './engine/voiceCommands';
import { useDeskControls } from './hooks/useDeskControls';
import type {
  AssemblyDefinition,
  HandGestureState,
  PartConnection,
  WorkbenchDomain,
} from './types/universal';

const INITIAL_GESTURE: HandGestureState = {
  mode: 'IDLE',
  handsDetected: 0,
  pointerNDC: null,
  splitTarget: null,
  orbitDelta: null,
  confidence: 0,
};

const DOMAIN_ICONS: Record<WorkbenchDomain, typeof Cpu> = {
  electronics: Cpu,
  aerospace: Rocket,
  automotive: Car,
  voxel: Box,
};

const VOXEL_COLORS = ['#22d3ee', '#38bdf8', '#f59e0b', '#ef4444', '#10b981', '#a855f7'];
const WIRE_COLORS = ['#22d3ee', '#f59e0b', '#10b981', '#ef4444', '#a855f7'];
const DEFAULT_HOTBAR_IDS = [
  'arduino-uno',
  'esp32-devkit',
  'breadboard-400',
  'led-red',
  'resistor-220',
  'ultrasonic-hcsr04',
  'servo-sg90',
  'dc-motor',
  'rocket-thruster',
];

function getInitialHotbarItems(): CatalogItem[] {
  const picked = DEFAULT_HOTBAR_IDS.map((id) => CATALOG_ITEMS.find((item) => item.id === id)).filter(
    (item): item is CatalogItem => Boolean(item)
  );
  return picked.length > 0 ? picked : CATALOG_ITEMS.slice(0, 9);
}

export default function App() {
  const [assemblies, setAssemblies] = useState<AssemblyDefinition[]>(BUILT_IN_ASSEMBLIES);
  const [activeAssemblyId, setActiveAssemblyId] = useState<string>(BUILT_IN_ASSEMBLIES[0].id);
  const [cameraEnabled, setCameraEnabled] = useState<boolean>(true);
  const [cameraStatus, setCameraStatus] = useState<'initializing' | 'active' | 'denied' | 'off'>('initializing');
  const [hologramMode, setHologramMode] = useState<boolean>(false);
  const [splitFactor, setSplitFactor] = useState<number>(0);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [gesture, setGesture] = useState<HandGestureState>(INITIAL_GESTURE);
  const [voxelColor, setVoxelColor] = useState<string>(VOXEL_COLORS[0]);

  // Scratch Builder, Catalog & Interactive Wiring
  const [showLaunchpad, setShowLaunchpad] = useState<boolean>(false);
  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [catalogOpen, setCatalogOpen] = useState<boolean>(false);
  const [wireMode, setWireMode] = useState<boolean>(false);
  const [pendingPort, setPendingPort] = useState<PortSelection | null>(null);
  const [hotbarItems, setHotbarItems] = useState<CatalogItem[]>(() => getInitialHotbarItems());
  const [activeHotbarSlot, setActiveHotbarSlot] = useState<number>(0);

  // Jarvis Voice AI State
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('stopped');
  const [lastVoiceCmd, setLastVoiceCmd] = useState<VoiceCommandResult | null>(null);
  const voiceControllerRef = useRef<VoiceController | null>(null);
  const lastGestureActionRef = useRef<{ mode: HandGestureState['mode']; at: number }>({
    mode: 'IDLE',
    at: 0,
  });

  // Physics & Sensor Controls
  const [physicsEnabled, setPhysicsEnabled] = useState<boolean>(false);
  const [physicsTransforms, setPhysicsTransforms] = useState<Record<string, PhysicsTransform>>({});
  const [sensorValues, setSensorValues] = useState({
    distanceCm: 42,
    potValue: 512,
    buttonPressed: false,
  });

  // Arduino IDE & Live Simulation State
  const [codeModalOpen, setCodeModalOpen] = useState<boolean>(false);
  const [sketchCode, setSketchCode] = useState<string>(ARDUINO_PRESETS[0].code);
  const [isSimRunning, setIsSimRunning] = useState<boolean>(true);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [pinStates, setPinStates] = useState<Record<number, number>>({});
  const [serialLogs, setSerialLogs] = useState<string[]>([]);
  const runnerRef = useRef<ArduinoRunner | null>(null);

  const activeAssembly = useMemo(
    () => assemblies.find((a) => a.id === activeAssemblyId) ?? assemblies[0],
    [assemblies, activeAssemblyId]
  );

  const selectedPart = useMemo(
    () => activeAssembly.parts.find((p) => p.id === selectedPartId) ?? null,
    [activeAssembly, selectedPartId]
  );

  const simulationState = useMemo(
    () => evaluateUniversalSimulation(activeAssembly, pinStates, sensorValues),
    [activeAssembly, pinStates, sensorValues]
  );

  // Compile Arduino sketch whenever code or running state changes
  useEffect(() => {
    if (!isSimRunning) {
      runnerRef.current = null;
      setPinStates({});
      return;
    }
    const runner = createArduinoRunner(sketchCode);
    runnerRef.current = runner;
    setCompileError(runner.compileError);
    if (runner.compileError) {
      setPinStates({});
    }
  }, [sketchCode, isSimRunning]);

  // Step Arduino simulator at ~30 Hz
  useEffect(() => {
    if (!isSimRunning) return;
    let lastTime = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(100, now - lastTime);
      lastTime = now;
      if (runnerRef.current && !runnerRef.current.compileError) {
        const res = runnerRef.current.step(dt);
        setPinStates({ ...res.pins });
        if (res.serialLogs.length > 0) {
          setSerialLogs((prev) => [...prev.slice(-60), ...res.serialLogs]);
        }
      }
    }, 33);
    return () => window.clearInterval(interval);
  }, [isSimRunning]);

  // Step cannon-es 3D rigid-body physics when enabled
  useEffect(() => {
    if (!physicsEnabled) {
      setPhysicsTransforms({});
      return;
    }
    const world = createDeskPhysicsWorld(activeAssembly.parts);
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhysicsTransforms(world.step(dt));
    }, 16);
    return () => {
      window.clearInterval(id);
      world.dispose();
    };
  }, [physicsEnabled, activeAssembly.id, activeAssembly.parts.length]);

  const handleGestureUpdate = useCallback((next: HandGestureState) => {
    setGesture(next);
    if (next.mode === 'SPLIT_BOMB' && next.splitTarget !== null) {
      setSplitFactor(next.splitTarget);
    }

    // Edge-triggered multi-finger gesture actions with cooldown
    const now = performance.now();
    const prev = lastGestureActionRef.current;
    if (
      (next.mode === 'PEACE_WIRE' || next.mode === 'THUMBS_UP') &&
      (prev.mode !== next.mode || now - prev.at > 1500)
    ) {
      lastGestureActionRef.current = { mode: next.mode, at: now };
      if (next.mode === 'PEACE_WIRE') {
        setWireMode((v) => !v);
        setPendingPort(null);
      } else if (next.mode === 'THUMBS_UP') {
        setPhysicsEnabled((v) => !v);
      }
    } else if (next.mode !== prev.mode && next.mode !== 'PEACE_WIRE' && next.mode !== 'THUMBS_UP') {
      lastGestureActionRef.current = { mode: next.mode, at: now };
    }
  }, []);

  const handleSpawnVoxel = useCallback(
    (pos: [number, number, number]) => {
      setAssemblies((prev) =>
        prev.map((asm) => {
          if (asm.id !== activeAssemblyId || asm.domain !== 'voxel') return asm;
          return {
            ...asm,
            parts: [...asm.parts, createVoxelPart(pos[0], pos[1], pos[2], voxelColor)],
          };
        })
      );
    },
    [activeAssemblyId, voxelColor]
  );

  const handleSpawnCatalogItem = useCallback(
    (item: CatalogItem) => {
      const count = activeAssembly.parts.length;
      const angle = count * 0.85;
      const radius = count === 0 ? 0 : 1.1 + (count % 3) * 0.65;
      const pos: [number, number, number] = [
        Math.round(Math.cos(angle) * radius * 10) / 10,
        0.35,
        Math.round(Math.sin(angle) * radius * 10) / 10,
      ];
      const newPart = createPartFromCatalog(item, pos);
      setAssemblies((prev) =>
        prev.map((asm) =>
          asm.id === activeAssemblyId ? { ...asm, parts: [...asm.parts, newPart] } : asm
        )
      );
      setSelectedPartId(newPart.id);
    },
    [activeAssemblyId, activeAssembly.parts.length]
  );

  const handleImportGltf = useCallback(
    (file: File) => {
      const url = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.(glb|gltf)$/i, '');
      const newPart = createCustomGltfPart(cleanName, url, [0, 0.5, 0]);
      setAssemblies((prev) =>
        prev.map((asm) =>
          asm.id === activeAssemblyId ? { ...asm, parts: [...asm.parts, newPart] } : asm
        )
      );
      setSelectedPartId(newPart.id);
    },
    [activeAssemblyId]
  );

  const handleImportGltfUrl = useCallback(
    (name: string, url: string) => {
      const cleanName = name.trim() || 'External 3D Model';
      const newPart = createCustomGltfPart(cleanName, url.trim(), [0, 0.5, 0]);
      setAssemblies((prev) =>
        prev.map((asm) =>
          asm.id === activeAssemblyId ? { ...asm, parts: [...asm.parts, newPart] } : asm
        )
      );
      setSelectedPartId(newPart.id);
    },
    [activeAssemblyId]
  );

  const handlePinToHotbar = useCallback((item: CatalogItem) => {
    setHotbarItems((prev) => {
      const existingIdx = prev.findIndex((x) => x.id === item.id);
      if (existingIdx !== -1) {
        setActiveHotbarSlot(existingIdx);
        return prev;
      }
      const next = [...prev];
      if (next.length < 9) {
        next.push(item);
        setActiveHotbarSlot(next.length - 1);
      } else {
        next[8] = item;
        setActiveHotbarSlot(8);
      }
      return next;
    });
  }, []);

  const handleNewBlankDesk = useCallback(() => {
    const scratchId = `scratch-${Date.now().toString(36)}`;
    const blank: AssemblyDefinition = {
      id: scratchId,
      name: `Scratch Lab ${assemblies.length - BUILT_IN_ASSEMBLIES.length + 1}`,
      domain: 'electronics',
      description: 'Blank universal AR desk — build anything from scratch.',
      parts: [],
      connections: [],
    };
    setAssemblies((prev) => [...prev, blank]);
    setActiveAssemblyId(scratchId);
    setSelectedPartId(null);
    setSplitFactor(0);
    setPhysicsEnabled(false);
    setCatalogOpen(true);
  }, [assemblies.length]);

  // Jarvis Voice Command Engine lifecycle
  const handleVoiceCommand = useCallback(
    (res: VoiceCommandResult) => {
      setLastVoiceCmd(res);
      switch (res.intent) {
        case 'OPEN_CATALOG':
          setCatalogOpen(true);
          break;
        case 'CLOSE_CATALOG':
          setCatalogOpen(false);
          break;
        case 'TOGGLE_WIRE':
          setWireMode((v) => !v);
          setPendingPort(null);
          break;
        case 'EXPLODE_VIEW':
          setSplitFactor(1);
          break;
        case 'ASSEMBLE_VIEW':
          setSplitFactor(0);
          break;
        case 'TOGGLE_HOLOGRAM':
          setHologramMode((v) => !v);
          break;
        case 'TOGGLE_PHYSICS':
          setPhysicsEnabled((v) => !v);
          break;
        case 'OPEN_CODE':
          setCodeModalOpen(true);
          break;
        case 'CLOSE_CODE':
          setCodeModalOpen(false);
          break;
        case 'BLANK_DESK':
          handleNewBlankDesk();
          break;
        case 'RESET_VIEW':
          setSplitFactor(0);
          setSelectedPartId(null);
          setPendingPort(null);
          break;
        case 'UNKNOWN':
          break;
      }
    },
    [handleNewBlankDesk]
  );

  useEffect(() => {
    const controller = createVoiceController(handleVoiceCommand, (status) => {
      setVoiceStatus(status);
    });
    voiceControllerRef.current = controller;
    if (voiceEnabled) {
      controller.start();
    }
    return () => {
      controller.stop();
      voiceControllerRef.current = null;
    };
  }, [handleVoiceCommand, voiceEnabled]);

  // Auto-clear voice command toast after 3.5s
  useEffect(() => {
    if (!lastVoiceCmd) return;
    const t = window.setTimeout(() => setLastVoiceCmd(null), 3500);
    return () => window.clearTimeout(t);
  }, [lastVoiceCmd]);

  const handleSelectPort = useCallback(
    (port: PortSelection) => {
      if (!pendingPort) {
        setPendingPort(port);
        return;
      }
      if (pendingPort.partId === port.partId && pendingPort.portId === port.portId) {
        setPendingPort(null);
        return;
      }
      const color = WIRE_COLORS[(activeAssembly.connections?.length ?? 0) % WIRE_COLORS.length];
      const newConn: PartConnection = {
        id: `wire-${Date.now().toString(36)}`,
        fromPart: pendingPort.partId,
        fromPortId: pendingPort.portId,
        fromOffset: pendingPort.offset,
        toPart: port.partId,
        toPortId: port.portId,
        toOffset: port.offset,
        color,
      };
      setAssemblies((prev) =>
        prev.map((asm) =>
          asm.id === activeAssemblyId
            ? { ...asm, connections: [...(asm.connections ?? []), newConn] }
            : asm
        )
      );
      setPendingPort(null);
    },
    [pendingPort, activeAssemblyId, activeAssembly.connections?.length]
  );

  const handleMovePart = useCallback(
    (partId: string, pos: [number, number, number]) => {
      setAssemblies((prev) =>
        prev.map((asm) =>
          asm.id === activeAssemblyId
            ? {
                ...asm,
                parts: asm.parts.map((p) => (p.id === partId ? { ...p, position: pos } : p)),
              }
            : asm
        )
      );
    },
    [activeAssemblyId]
  );

  const handleDeleteSelectedPart = useCallback(() => {
    if (!selectedPartId) return;
    setAssemblies((prev) =>
      prev.map((asm) =>
        asm.id === activeAssemblyId
          ? {
              ...asm,
              parts: asm.parts.filter((p) => p.id !== selectedPartId),
              connections: (asm.connections ?? []).filter(
                (c) => c.fromPart !== selectedPartId && c.toPart !== selectedPartId
              ),
            }
          : asm
      )
    );
    setSelectedPartId(null);
  }, [activeAssemblyId, selectedPartId]);

  const handleSelectAssembly = (id: string) => {
    setActiveAssemblyId(id);
    setSelectedPartId(null);
    setPendingPort(null);
    setSplitFactor(0);
    setPhysicsEnabled(false);
    setShowLaunchpad(false);
  };

  // Global conflict-free keyboard shortcuts (C, W, P, H, K, V, G, Space, Delete, Esc)
  useDeskControls(
    {
      onToggleCatalog: () => setCatalogOpen((v) => !v),
      onToggleWire: () => {
        setWireMode((v) => !v);
        setPendingPort(null);
      },
      onTogglePhysics: () => setPhysicsEnabled((v) => !v),
      onToggleHologram: () => setHologramMode((v) => !v),
      onToggleCode: () => setCodeModalOpen((v) => !v),
      onToggleVoice: () => setVoiceEnabled((v) => !v),
      onToggleGuide: () => setGuideOpen((v) => !v),
      onToggleSplitBomb: () => setSplitFactor((v) => (v > 0.5 ? 0 : 1)),
      onDeleteSelected: handleDeleteSelectedPart,
      onEscape: () => {
        if (guideOpen) setGuideOpen(false);
        else if (catalogOpen) setCatalogOpen(false);
        else if (codeModalOpen) setCodeModalOpen(false);
        else if (pendingPort) setPendingPort(null);
        else setSelectedPartId(null);
      },
    },
    !showLaunchpad
  );

  if (showLaunchpad) {
    return (
      <>
        <LaunchpadView
          assemblies={assemblies}
          onLaunchAssembly={handleSelectAssembly}
          onNewBlankDesk={() => {
            setShowLaunchpad(false);
            handleNewBlankDesk();
          }}
          onOpenGuide={() => setGuideOpen(true)}
        />
        <GestureGuideModal isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
      </>
    );
  }

  return (
    <div className="relative w-screen h-screen bg-[#050816] overflow-hidden text-slate-100">
      {/* Layer 1: Live AR Webcam + Stark Hand Skeleton Overlay */}
      <ARCameraLayer
        cameraEnabled={cameraEnabled}
        onGestureUpdate={handleGestureUpdate}
        onCameraStatus={setCameraStatus}
      />

      {/* Layer 2: Transparent 3D Holographic Spatial Workbench (GPU / RTX Accelerated) */}
      <div className="absolute inset-0 z-10">
        <SpatialWorkbench3D
          assembly={activeAssembly}
          splitFactor={splitFactor}
          hologramMode={hologramMode}
          selectedPartId={selectedPartId}
          onSelectPart={setSelectedPartId}
          gesture={gesture}
          pinStates={pinStates}
          onSpawnVoxel={handleSpawnVoxel}
          simulationState={simulationState}
          wireMode={wireMode}
          pendingPort={pendingPort}
          onSelectPort={handleSelectPort}
          physicsEnabled={physicsEnabled}
          physicsTransforms={physicsTransforms}
          onMovePart={handleMovePart}
        />
      </div>

      {/* Layer 3: Stark-Style HUD */}
      <header className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Brand & Camera Status */}
        <div className="hud-panel rounded-xl px-3.5 py-2 flex items-center gap-3 pointer-events-auto">
          <button
            onClick={() => setShowLaunchpad(true)}
            title="Open Launchpad / Home"
            className="p-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/40 text-violet-200 cursor-pointer transition"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
          <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse shadow-[0_0_10px_#8b5cf6]" />
          <div>
            <h1 className="text-sm font-bold tracking-widest uppercase hud-glow-text text-violet-200 font-display">
              ShaikLab OS
            </h1>
            <p className="text-[10px] tracking-wider text-blue-300/80 uppercase">
              {cameraStatus === 'active'
                ? 'AR CAM LIVE'
                : cameraStatus === 'denied'
                  ? 'GRID MODE'
                  : cameraStatus === 'initializing'
                    ? 'INIT CAM...'
                    : 'GRID MODE'}{' '}
              • {activeAssembly.parts.length} PARTS
            </p>
          </div>
        </div>

        {/* Universal Workbench Switcher */}
        <div className="hud-panel rounded-xl p-1 flex items-center gap-1 pointer-events-auto max-w-full overflow-x-auto">
          {assemblies.map((asm) => {
            const Icon = DOMAIN_ICONS[asm.domain];
            const isActive = asm.id === activeAssembly.id;
            return (
              <button
                key={asm.id}
                onClick={() => handleSelectAssembly(asm.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-violet-500/30 text-violet-100 border border-violet-400/60 shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                    : 'text-slate-300 hover:text-violet-200 hover:bg-blue-950/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{asm.name}</span>
              </button>
            );
          })}
        </div>

        {/* Studio Action Bar */}
        <div className="hud-panel rounded-xl p-1 flex items-center gap-1 pointer-events-auto">
          <button
            onClick={() => setCatalogOpen((v) => !v)}
            title="Open Universal Component Catalog"
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              catalogOpen
                ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/60'
                : 'bg-slate-800/70 text-cyan-200 hover:bg-cyan-500/20'
            }`}
          >
            <PackagePlus className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Catalog</span>
          </button>

          <button
            onClick={() => {
              setWireMode((v) => !v);
              setPendingPort(null);
            }}
            title="Interactive Port-to-Port Wiring Mode"
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              wireMode
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                : 'bg-slate-800/70 text-slate-300 hover:text-amber-200'
            }`}
          >
            <Cable className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{wireMode ? 'Wiring ON' : 'Wire'}</span>
          </button>

          <button
            onClick={() => setPhysicsEnabled((v) => !v)}
            title="Toggle 3D Gravity & Rigid-Body Physics"
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              physicsEnabled
                ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                : 'bg-slate-800/70 text-slate-300 hover:text-rose-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{physicsEnabled ? 'Physics ON' : 'Physics'}</span>
          </button>

          <button
            onClick={() => setVoiceEnabled((v) => !v)}
            title={
              voiceStatus === 'unsupported'
                ? 'Speech Recognition not supported in this browser'
                : 'Toggle Jarvis Voice Control ("open catalog", "wire mode", "split bomb")'
            }
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              voiceEnabled
                ? voiceStatus === 'listening'
                  ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                  : 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                : 'bg-slate-800/70 text-slate-300 hover:text-cyan-200'
            }`}
          >
            {voiceEnabled ? <Mic className="w-3.5 h-3.5 animate-pulse" /> : <MicOff className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{voiceEnabled ? 'Voice ON' : 'Voice'}</span>
          </button>

          <button
            onClick={() => setCameraEnabled((v) => !v)}
            title="Toggle AR Webcam"
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              cameraEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                : 'bg-slate-800/70 text-slate-400'
            }`}
          >
            {cameraEnabled ? <Camera className="w-3.5 h-3.5" /> : <CameraOff className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setHologramMode((v) => !v)}
            title="Toggle Hologram X-Ray Mode"
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              hologramMode
                ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                : 'bg-slate-800/70 text-slate-300 hover:text-cyan-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setCodeModalOpen((v) => !v)}
            title="Open Arduino Code & Telemetry (K)"
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              codeModalOpen
                ? 'bg-violet-500/30 text-violet-100 border border-violet-400/60'
                : 'bg-slate-900/70 text-slate-300 hover:text-violet-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Code</span>
          </button>

          <button
            onClick={() => setGuideOpen((v) => !v)}
            title="Hand Gestures, Voice & Shortcuts Guide (G)"
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              guideOpen
                ? 'bg-blue-500/30 text-blue-100 border border-blue-400/60'
                : 'bg-slate-900/70 text-slate-300 hover:text-blue-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Minecraft-Style 3D Creative Inventory Modal */}
      <CatalogDrawer
        isOpen={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        onSpawnItem={handleSpawnCatalogItem}
        onImportGltf={handleImportGltf}
        onImportGltfUrl={handleImportGltfUrl}
        onPinToHotbar={handlePinToHotbar}
        onNewBlankDesk={handleNewBlankDesk}
      />

      {/* Voice Command Toast */}
      {lastVoiceCmd && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 hud-panel rounded-full px-4 py-1.5 flex items-center gap-2 text-xs pointer-events-none">
          <Mic className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-300">“{lastVoiceCmd.transcript}”</span>
          <span className="text-cyan-500">→</span>
          <span className="font-mono font-semibold text-cyan-200">{lastVoiceCmd.intent}</span>
        </div>
      )}

      {/* Right-Side Inspector, Live Sensors & Voxel Palette */}
      <aside className="absolute top-20 right-3 z-20 w-64 flex flex-col gap-2.5 pointer-events-none">
        {wireMode && (
          <div className="hud-panel rounded-xl p-3 pointer-events-auto border-amber-400/40">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1">
              <Cable className="w-3.5 h-3.5" /> Interactive Wiring
            </div>
            <p className="text-[11px] text-slate-300">
              {pendingPort
                ? `Selected ${pendingPort.portId}. Click another port to connect!`
                : 'Click any glowing port sphere on a 3D component to start a wire.'}
            </p>
          </div>
        )}

        {/* Virtual Sensor Environment Controls */}
        <div className="hud-panel rounded-xl p-3 pointer-events-auto">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-2">
            <Activity className="w-3.5 h-3.5" /> Virtual Sensors
          </div>
          <div className="space-y-2 text-[11px]">
            <div>
              <div className="flex justify-between text-slate-300 mb-0.5">
                <span>Potentiometer</span>
                <span className="font-mono text-cyan-300">{sensorValues.potValue}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1023}
                value={sensorValues.potValue}
                onChange={(e) =>
                  setSensorValues((s) => ({ ...s, potValue: Number(e.target.value) }))
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-slate-300 mb-0.5">
                <span>Ultrasonic (HC-SR04)</span>
                <span className="font-mono text-cyan-300">{sensorValues.distanceCm} cm</span>
              </div>
              <input
                type="range"
                min={2}
                max={400}
                value={sensorValues.distanceCm}
                onChange={(e) =>
                  setSensorValues((s) => ({ ...s, distanceCm: Number(e.target.value) }))
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
            <button
              onClick={() =>
                setSensorValues((s) => ({ ...s, buttonPressed: !s.buttonPressed }))
              }
              className={`w-full py-1 rounded-md text-xs font-medium cursor-pointer transition ${
                sensorValues.buttonPressed
                  ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/50'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
              }`}
            >
              Push Button: {sensorValues.buttonPressed ? 'PRESSED' : 'RELEASED'}
            </button>
          </div>
        </div>

        {activeAssembly.domain === 'voxel' && (
          <div className="hud-panel rounded-xl p-3 pointer-events-auto">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Voxel Builder
            </div>
            <p className="text-[11px] text-slate-300 mb-2">
              Pinch or click the grid to place 3D blocks in AR.
            </p>
            <div className="flex items-center gap-1.5">
              {VOXEL_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setVoxelColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded-md cursor-pointer transition-transform ${
                    voxelColor === c ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {selectedPart && (
          <div className="hud-panel rounded-xl p-3 pointer-events-auto">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase tracking-widest text-cyan-400 font-semibold">
                {selectedPart.category}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDeleteSelectedPart}
                  title="Delete Part"
                  className="text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setSelectedPartId(null)}
                  className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
                >
                  ESC
                </button>
              </div>
            </div>
            <h2 className="text-sm font-bold text-white mb-2">{selectedPart.name}</h2>
            <div className="space-y-1 border-t border-cyan-500/20 pt-2">
              {Object.entries(selectedPart.specs).map(([k, v]) => (
                <div key={k} className="flex justify-between text-[11px]">
                  <span className="text-slate-400">{k}</span>
                  <span className="text-cyan-200 font-mono">{v}</span>
                </div>
              ))}
              {simulationState.partOutputs[selectedPart.id] && (
                <div className="flex justify-between text-[11px] pt-1 border-t border-cyan-500/15">
                  <span className="text-amber-300">Live Power</span>
                  <span className="text-amber-200 font-mono">
                    {Math.round(simulationState.partOutputs[selectedPart.id].power * 100)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Bottom Split-Bomb, Minecraft Hotbar & Gesture Telemetry Dock */}
      <footer className="absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto">
          <MinecraftHotbar
            items={hotbarItems}
            activeIndex={activeHotbarSlot}
            onSelectSlot={setActiveHotbarSlot}
            onSpawnSlot={handleSpawnCatalogItem}
          />
        </div>

        <div className="w-full flex flex-wrap items-center justify-between gap-3">
          <div className="hud-panel rounded-xl px-3.5 py-2 flex items-center gap-3 pointer-events-auto">
            <Hand className="w-4 h-4 text-cyan-400" />
            <div className="text-xs">
              <span className="text-slate-400 mr-1.5">GESTURE:</span>
              <span className="font-mono font-bold text-cyan-300">{gesture.mode}</span>
              <span className="text-slate-500 mx-2">|</span>
              <span className="text-slate-400">HANDS: {gesture.handsDetected}</span>
            </div>
          </div>

          <div className="hud-panel rounded-xl px-4 py-2 flex items-center gap-3 pointer-events-auto">
            <Bomb className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold tracking-wider uppercase text-amber-200">
              Split-Bomb
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={splitFactor}
              onChange={(e) => setSplitFactor(parseFloat(e.target.value))}
              className="w-32 sm:w-44 accent-cyan-400 cursor-pointer"
            />
            <span className="text-xs font-mono text-cyan-300 w-10 text-right">
              {Math.round(splitFactor * 100)}%
            </span>
            <button
              onClick={() => setSplitFactor((v) => (v > 0.5 ? 0 : 1))}
              className="px-2.5 py-1 rounded-md bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-[11px] font-medium text-cyan-200 cursor-pointer flex items-center gap-1"
            >
              <Layers className="w-3 h-3" />
              {splitFactor > 0.5 ? 'Assemble' : 'Explode'}
            </button>
          </div>
        </div>
      </footer>

      {/* Arduino IDE & Pin Telemetry Modal */}
      <CodeWorkbenchModal
        isOpen={codeModalOpen}
        onClose={() => setCodeModalOpen(false)}
        code={sketchCode}
        onChangeCode={setSketchCode}
        presets={ARDUINO_PRESETS}
        isRunning={isSimRunning}
        onToggleRun={() => setIsSimRunning((v) => !v)}
        compileError={compileError}
        pinStates={pinStates}
        serialLogs={serialLogs}
      />

      {/* Hand Gestures, Voice & Keyboard Shortcuts Guide Modal (Stitch Page 5) */}
      <GestureGuideModal isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
