import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Cpu,
  Play,
  Square,
  Terminal,
  X,
  Zap,
} from 'lucide-react';

export interface CodePreset {
  id: string;
  name: string;
  code: string;
}

export interface CodeWorkbenchModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  onChangeCode: (code: string) => void;
  presets: CodePreset[];
  isRunning: boolean;
  onToggleRun: () => void;
  compileError: string | null;
  pinStates: Record<number, number>;
  serialLogs: string[];
}

function normalizePinLevel(raw: number | undefined): number {
  if (raw === undefined || Number.isNaN(raw)) return 0;
  if (raw > 1) return Math.min(1, raw / 255);
  return Math.max(0, raw);
}

interface PinTelemetryCardProps {
  pin: number;
  label: string;
  colorClass: string;
  glowColor: string;
  rawValue: number | undefined;
}

const PinTelemetryCard: React.FC<PinTelemetryCardProps> = ({
  pin,
  label,
  colorClass,
  glowColor,
  rawValue,
}) => {
  const level = normalizePinLevel(rawValue);
  const percent = Math.round(level * 100);
  const displayRaw = rawValue !== undefined ? Math.round(rawValue) : 0;

  return (
    <div className="rounded-lg border border-cyan-500/25 bg-slate-950/70 p-2.5 flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full transition-all duration-150 ${colorClass}`}
            style={{
              opacity: 0.25 + level * 0.75,
              boxShadow:
                level > 0.05 ? `0 0 ${6 + level * 12}px ${glowColor}` : 'none',
            }}
          />
          <span className="text-xs font-mono font-semibold text-cyan-100">
            D{pin} · {label}
          </span>
        </div>
        <span className="text-[11px] font-mono text-cyan-300/90">
          {displayRaw > 1 ? `${displayRaw}/255` : level > 0.5 ? 'HIGH' : 'LOW'} ({percent}%)
        </span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{
            width: `${percent}%`,
            backgroundColor: glowColor,
            boxShadow: level > 0.05 ? `0 0 8px ${glowColor}` : 'none',
          }}
        />
      </div>
    </div>
  );
};

export const CodeWorkbenchModal: React.FC<CodeWorkbenchModalProps> = ({
  isOpen,
  onClose,
  code,
  onChangeCode,
  presets,
  isRunning,
  onToggleRun,
  compileError,
  pinStates,
  serialLogs,
}) => {
  const serialEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      serialEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [serialLogs, isOpen]);

  if (!isOpen) return null;

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = presets.find((p) => p.id === e.target.value);
    if (selected) {
      onChangeCode(selected.code);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const nextValue = `${code.substring(0, start)}  ${code.substring(end)}`;
      onChangeCode(nextValue);
      requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  };

  const matchedPresetId =
    presets.find((p) => p.code.trim() === code.trim())?.id ?? '';

  return (
    <div className="fixed inset-y-4 right-4 z-40 w-[min(92vw,540px)] flex flex-col hud-panel rounded-xl overflow-hidden text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-500/25 bg-slate-950/60">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-cyan-500/15 border border-cyan-400/35 text-cyan-300">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-wide text-cyan-100 hud-glow-text">
              ARDUINO IDE &amp; PIN TELEMETRY
            </h2>
            <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/75">
              ATmega328P · Live Spatial Firmware Runtime
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Arduino IDE"
          className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-200 hover:bg-cyan-500/15 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Toolbar: Preset Selector & Compile/Run */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-cyan-500/20 bg-slate-900/50">
        <div className="flex items-center gap-2 flex-1 min-w-[180px]">
          <label
            htmlFor="sketch-preset-select"
            className="text-[11px] font-mono uppercase tracking-wider text-cyan-400/80"
          >
            Preset
          </label>
          <select
            id="sketch-preset-select"
            value={matchedPresetId}
            onChange={handlePresetChange}
            className="flex-1 rounded-md border border-cyan-500/30 bg-slate-950/80 px-2.5 py-1.5 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-400"
          >
            <option value="" disabled>
              Custom Sketch
            </option>
            {presets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onToggleRun}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-mono font-semibold tracking-wide transition-all cursor-pointer border ${
            isRunning
              ? 'bg-rose-500/20 border-rose-400/60 text-rose-200 hover:bg-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.25)]'
              : 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100 hover:bg-cyan-500/30 shadow-[0_0_14px_rgba(34,211,238,0.28)]'
          }`}
        >
          {isRunning ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>HALT MCU</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>COMPILE &amp; UPLOAD</span>
            </>
          )}
        </button>
      </div>

      {/* Compile Error Banner */}
      {compileError && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-lg border border-rose-500/50 bg-rose-950/60 text-rose-200 text-xs font-mono flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span className="break-words">{compileError}</span>
        </div>
      )}

      {/* Code Editor */}
      <div className="flex-1 min-h-[180px] p-4 flex flex-col gap-3 overflow-hidden">
        <div className="flex-1 flex flex-col rounded-lg border border-cyan-500/25 bg-slate-950/85 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-cyan-500/15 bg-slate-900/70 text-[10px] font-mono text-cyan-400/80">
            <span>sketch_shaiklab.ino</span>
            <span className="flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                }`}
              />
              {isRunning ? 'MCU RUNNING' : 'IDLE'}
            </span>
          </div>
          <textarea
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            aria-label="Arduino Sketch Editor"
            className="flex-1 w-full resize-none bg-transparent p-3 text-xs leading-relaxed font-mono text-cyan-50 placeholder:text-slate-600 focus:outline-none"
          />
        </div>

        {/* Live Pin Telemetry: D9 & D13 */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-400/80">
            <Zap className="w-3 h-3" />
            <span>Live Pin Telemetry</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <PinTelemetryCard
              pin={13}
              label="BUILTIN LED"
              colorClass="bg-amber-400"
              glowColor="#fbbf24"
              rawValue={pinStates[13]}
            />
            <PinTelemetryCard
              pin={9}
              label="PWM LED"
              colorClass="bg-cyan-400"
              glowColor="#22d3ee"
              rawValue={pinStates[9]}
            />
          </div>
        </div>

        {/* Serial Monitor */}
        <div className="h-36 flex flex-col rounded-lg border border-cyan-500/25 bg-slate-950/90 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-cyan-500/15 bg-slate-900/70">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-300">
              <Terminal className="w-3 h-3" />
              <span>Serial Monitor · 9600 baud</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              {serialLogs.length} {serialLogs.length === 1 ? 'line' : 'lines'}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2.5 font-mono text-[11px] leading-5 text-emerald-300/90 space-y-0.5">
            {serialLogs.length === 0 ? (
              <div className="text-slate-500 italic">
                No serial output yet. Upload &amp; run sketch to stream logs.
              </div>
            ) : (
              serialLogs.map((line, index) => (
                <div key={`${index}-${line.slice(0, 16)}`} className="break-all">
                  <span className="text-cyan-500/50 mr-2 select-none">&gt;</span>
                  {line}
                </div>
              ))
            )}
            <div ref={serialEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeWorkbenchModal;
