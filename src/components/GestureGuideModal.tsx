import React, { useEffect } from 'react';
import {
  Hand,
  Keyboard,
  Mic,
  X,
} from 'lucide-react';

export interface GestureGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface GestureItem {
  token: string;
  pose: string;
  action: string;
  accent: 'violet' | 'cobalt';
}

const GESTURES: GestureItem[] = [
  {
    token: 'SPLIT_BOMB',
    pose: 'Two-hand spread / pull apart',
    action: 'Continuously explodes or reassembles the active 3D model (0%–100%).',
    accent: 'violet',
  },
  {
    token: 'PINCH',
    pose: 'Thumb + index pinch',
    action: 'Grabs and repositions the targeted component in 3D space.',
    accent: 'violet',
  },
  {
    token: 'PEACE_WIRE',
    pose: 'Peace sign (index + middle)',
    action: 'Toggles Wire Mode to connect component ports.',
    accent: 'cobalt',
  },
  {
    token: 'THUMBS_UP',
    pose: 'Thumbs up gesture',
    action: 'Confirms action or triggers quick assembly lock-in.',
    accent: 'cobalt',
  },
  {
    token: 'FIST_LOCK',
    pose: 'Closed fist',
    action: 'Locks the current camera and part selection state.',
    accent: 'violet',
  },
  {
    token: 'ORBIT',
    pose: 'Open palm movement',
    action: 'Smoothly rotates the 3D workbench camera around the assembly.',
    accent: 'cobalt',
  },
  {
    token: 'POINT',
    pose: 'Single index finger extended',
    action: 'Moves the spatial reticle to highlight and inspect parts.',
    accent: 'violet',
  },
];

const VOICE_COMMANDS: Array<{ phrase: string; description: string }> = [
  { phrase: 'open catalog', description: 'Opens the 3D creative component catalog' },
  { phrase: 'close catalog', description: 'Closes the component catalog drawer' },
  { phrase: 'wire mode', description: 'Toggles interactive port-to-port wiring' },
  { phrase: 'split bomb', description: 'Explodes the assembly outward' },
  { phrase: 'assemble', description: 'Collapses parts back to assembled state' },
  { phrase: 'hologram', description: 'Toggles Holo X-Ray translucent shading' },
  { phrase: 'physics', description: 'Toggles live gravity & physics simulation' },
  { phrase: 'open code', description: 'Opens the Arduino Code Lab modal' },
  { phrase: 'blank desk', description: 'Clears the workbench to start from scratch' },
];

const KEYBOARD_SHORTCUTS: Array<{ keys: string; description: string }> = [
  { keys: 'C', description: 'Toggle 3D Catalog' },
  { keys: 'W', description: 'Toggle Wire Mode' },
  { keys: 'P', description: 'Toggle Physics' },
  { keys: 'H', description: 'Toggle Hologram X-Ray' },
  { keys: 'G', description: 'Toggle Gestures & Voice Guide' },
  { keys: '1-9', description: 'Select & Spawn Hotbar Slot' },
  { keys: 'Space', description: 'Toggle Split-Bomb (0% / 100%)' },
  { keys: 'Delete', description: 'Remove Selected Part' },
];

export const GestureGuideModal: React.FC<GestureGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050816]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gesture-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl hud-panel overflow-hidden text-[#F1F5F9]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#8B5CF6]/30 bg-[#050816]/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#7C3AED]/20 border border-[#8B5CF6]/45 text-[#A78BFA]">
              <Hand className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="gesture-guide-title"
                className="font-display text-base font-bold tracking-wide text-[#F1F5F9] hud-glow-text"
              >
                Hand Gestures, Voice &amp; Keyboard Guide
              </h2>
              <p className="text-[11px] font-mono uppercase tracking-widest text-[#94A3B8]">
                ShaikLab OS · Spatial Interaction Matrix
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#7C3AED]/20 border border-transparent hover:border-[#8B5CF6]/40 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: 7 Hand Gestures */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-[#A78BFA] flex items-center gap-2">
                <Hand className="w-3.5 h-3.5" />
                <span>Hand Gestures</span>
              </h3>
              <span className="text-[10px] font-mono text-[#94A3B8]">7 active gestures</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {GESTURES.map((g) => (
                <div
                  key={g.token}
                  className={`rounded-xl p-3.5 bg-[#050816]/75 border transition-colors ${
                    g.accent === 'violet'
                      ? 'border-[#8B5CF6]/35 hover:border-[#A78BFA]/60'
                      : 'border-[#3B82F6]/35 hover:border-[#60A5FA]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-md border ${
                        g.accent === 'violet'
                          ? 'bg-[#7C3AED]/20 border-[#8B5CF6]/45 text-[#A78BFA]'
                          : 'bg-[#3B82F6]/20 border-[#3B82F6]/45 text-[#60A5FA]'
                      }`}
                    >
                      {g.token}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#F1F5F9] mb-1">
                    {g.pose}
                  </p>
                  <p className="text-[11px] text-[#94A3B8] leading-relaxed">
                    {g.action}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 2: 9 Voice Commands */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-[#60A5FA] flex items-center gap-2">
                <Mic className="w-3.5 h-3.5" />
                <span>Voice Commands</span>
              </h3>
              <span className="text-[10px] font-mono text-[#94A3B8]">9 exact phrases</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {VOICE_COMMANDS.map((cmd) => (
                <div
                  key={cmd.phrase}
                  className="rounded-lg px-3 py-2.5 bg-[#050816]/70 border border-[#3B82F6]/30 flex flex-col gap-1"
                >
                  <code className="text-xs font-mono font-semibold text-[#60A5FA]">
                    &ldquo;{cmd.phrase}&rdquo;
                  </code>
                  <span className="text-[11px] text-[#94A3B8] leading-snug">
                    {cmd.description}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Keyboard Shortcuts */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-[#A78BFA] flex items-center gap-2">
                <Keyboard className="w-3.5 h-3.5" />
                <span>Keyboard Shortcuts</span>
              </h3>
              <span className="text-[10px] font-mono text-[#94A3B8]">8 bindings</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {KEYBOARD_SHORTCUTS.map((sc) => (
                <div
                  key={sc.keys}
                  className="rounded-lg px-3 py-2 bg-[#050816]/70 border border-[#8B5CF6]/25 flex items-center gap-2.5"
                >
                  <kbd className="shrink-0 min-w-[2.25rem] text-center px-2 py-1 rounded-md text-[11px] font-mono font-bold bg-[#0B122B] border border-[#8B5CF6]/45 text-[#A78BFA] shadow-[0_0_8px_rgba(124,58,237,0.2)]">
                    {sc.keys}
                  </kbd>
                  <span className="text-[11px] text-[#F1F5F9]/90 leading-snug">
                    {sc.description}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#8B5CF6]/25 bg-[#050816]/60 flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#94A3B8]">
            Press <kbd className="px-1.5 py-0.5 rounded bg-[#0B122B] border border-[#8B5CF6]/35 text-[#A78BFA]">Esc</kbd> to close
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#7C3AED] hover:bg-[#8B5CF6] text-[#F1F5F9] text-xs font-display font-semibold tracking-wide transition-colors cursor-pointer shadow-[0_0_16px_rgba(124,58,237,0.35)]"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default GestureGuideModal;
