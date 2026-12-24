import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bomb,
  Box,
  Camera,
  CameraOff,
  Code2,
  Cpu,
  Eye,
  Hand,
  Layers,
  Rocket,
  Car,
  Sparkles,
} from 'lucide-react';
import ARCameraLayer from './components/ARCameraLayer';
import { SpatialWorkbench3D } from './components/SpatialWorkbench3D';
import { CodeWorkbenchModal } from './components/CodeWorkbenchModal';
import { BUILT_IN_ASSEMBLIES, createVoxelPart } from './data/assemblies';
import { ARDUINO_PRESETS, createArduinoRunner, type ArduinoRunner } from './engine/arduinoSim';
import type { AssemblyDefinition, HandGestureState, WorkbenchDomain } from './types/universal';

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

  const handleGestureUpdate = useCallback((next: HandGestureState) => {
    setGesture(next);
    if (next.mode === 'SPLIT_BOMB' && next.splitTarget !== null) {
      setSplitFactor(next.splitTarget);
    }
  }, []);

  const handleSpawnVoxel = useCallback(
    (pos: [number, number, number]) => {
      setAssemblies((prev) =>
        prev.map((asm) => {
          if (asm.id !== activeAssemblyId || asm.domain !== 'voxel') return asm;
          const newPart = createVoxelPart(pos[0], pos[1], pos[2], voxelColor);
          return {
            ...asm,
            parts: [...asm.parts, newPart],
          };
        })
      );
    },
    [activeAssemblyId, voxelColor]
  );

  const handleSelectAssembly = (id: string) => {
    setActiveAssemblyId(id);
    setSelectedPartId(null);
    setSplitFactor(0);
  };

  return (
    <div className="relative w-screen h-screen bg-slate-950 overflow-hidden text-cyan-50">
      {/* Layer 1: Live AR Webcam + Stark Hand Skeleton Overlay */}
      <ARCameraLayer
        cameraEnabled={cameraEnabled}
        onGestureUpdate={handleGestureUpdate}
        onCameraStatus={setCameraStatus}
      />

      {/* Layer 2: Transparent 3D Holographic Spatial Workbench */}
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
        />
      </div>

      {/* Layer 3: Stark-Style HUD */}
      <header className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Brand & Camera Status */}
        <div className="hud-panel rounded-xl px-4 py-2.5 flex items-center gap-3 pointer-events-auto">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]" />
          <div>
            <h1 className="text-sm font-bold tracking-widest uppercase hud-glow-text text-cyan-300">
              ShaikLab OS
            </h1>
            <p className="text-[10px] tracking-wider text-cyan-400/70 uppercase">
              Universal Spatial AR Engine •{' '}
              {cameraStatus === 'active'
                ? 'AR CAM LIVE'
                : cameraStatus === 'denied'
                  ? 'CAM DENIED (GRID MODE)'
                  : cameraStatus === 'initializing'
                    ? 'INIT CAM...'
                    : 'GRID MODE'}
            </p>
          </div>
        </div>

        {/* Universal Workbench Switcher */}
        <div className="hud-panel rounded-xl p-1.5 flex items-center gap-1 pointer-events-auto">
          {assemblies.map((asm) => {
            const Icon = DOMAIN_ICONS[asm.domain];
            const isActive = asm.id === activeAssembly.id;
            return (
              <button
                key={asm.id}
                onClick={() => handleSelectAssembly(asm.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                    : 'text-slate-300 hover:text-cyan-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{asm.name}</span>
              </button>
            );
          })}
        </div>

        {/* System Controls */}
        <div className="hud-panel rounded-xl p-1.5 flex items-center gap-1.5 pointer-events-auto">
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
            <span className="hidden md:inline">AR Cam</span>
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
            <span className="hidden md:inline">Holo X-Ray</span>
          </button>

          <button
            onClick={() => setCodeModalOpen((v) => !v)}
            title="Open Arduino Code & Telemetry"
            className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition ${
              codeModalOpen
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                : 'bg-slate-800/70 text-slate-300 hover:text-amber-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Code Lab</span>
          </button>
        </div>
      </header>

      {/* Right-Side Inspector / Voxel Palette */}
      <aside className="absolute top-20 right-3 z-20 w-64 flex flex-col gap-2.5 pointer-events-none">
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
              <button
                onClick={() => setSelectedPartId(null)}
                className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
              >
                ESC
              </button>
            </div>
            <h2 className="text-sm font-bold text-white mb-2">{selectedPart.name}</h2>
            <div className="space-y-1 border-t border-cyan-500/20 pt-2">
              {Object.entries(selectedPart.specs).map(([k, v]) => (
                <div key={k} className="flex justify-between text-[11px]">
                  <span className="text-slate-400">{k}</span>
                  <span className="text-cyan-200 font-mono">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Bottom Split-Bomb & Gesture Telemetry Dock */}
      <footer className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Hand Gesture Telemetry */}
        <div className="hud-panel rounded-xl px-3.5 py-2 flex items-center gap-3 pointer-events-auto">
          <Hand className="w-4 h-4 text-cyan-400" />
          <div className="text-xs">
            <span className="text-slate-400 mr-1.5">GESTURE:</span>
            <span className="font-mono font-bold text-cyan-300">{gesture.mode}</span>
            <span className="text-slate-500 mx-2">|</span>
            <span className="text-slate-400">HANDS: {gesture.handsDetected}</span>
          </div>
        </div>

        {/* Split-Bomb Exploded View Control */}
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
    </div>
  );
}
