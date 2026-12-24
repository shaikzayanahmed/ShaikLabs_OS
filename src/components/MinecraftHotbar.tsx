import React, { useEffect } from 'react';
import type { CatalogCategory, CatalogItem } from '../data/catalog';
import type { PartNode } from '../types/universal';

export interface MinecraftHotbarProps {
  items: CatalogItem[];
  activeIndex: number;
  onSelectSlot: (index: number) => void;
  onSpawnSlot: (item: CatalogItem) => void;
}

const SLOT_COUNT = 9;

const CATEGORY_TINT: Record<
  CatalogCategory,
  {
    border: string;
    dot: string;
    bg: string;
    glow: string;
  }
> = {
  mcu: {
    border: 'border-cyan-400/35',
    dot: 'bg-cyan-400',
    bg: 'from-cyan-500/15 to-slate-950/90',
    glow: 'shadow-[0_0_16px_rgba(34,211,238,0.45)]',
  },
  sensors: {
    border: 'border-emerald-400/35',
    dot: 'bg-emerald-400',
    bg: 'from-emerald-500/15 to-slate-950/90',
    glow: 'shadow-[0_0_16px_rgba(52,211,153,0.45)]',
  },
  actuators: {
    border: 'border-amber-400/35',
    dot: 'bg-amber-400',
    bg: 'from-amber-500/15 to-slate-950/90',
    glow: 'shadow-[0_0_16px_rgba(251,191,36,0.45)]',
  },
  robotics: {
    border: 'border-violet-400/35',
    dot: 'bg-violet-400',
    bg: 'from-violet-500/15 to-slate-950/90',
    glow: 'shadow-[0_0_16px_rgba(167,139,250,0.45)]',
  },
  voxels: {
    border: 'border-sky-400/35',
    dot: 'bg-sky-400',
    bg: 'from-sky-500/15 to-slate-950/90',
    glow: 'shadow-[0_0_16px_rgba(56,189,248,0.45)]',
  },
};

function getShortName(name: string): string {
  const cleaned = name
    .replace(/\b(Micro|Rotary|Tactile|Carbon|Active|Alkaline|Modular|All-Terrain)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const parts = cleaned.split(' ');
  if (parts.length >= 2 && (parts[0].length + parts[1].length) <= 10) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0]?.slice(0, 9) || name.slice(0, 9);
}

const HotbarSwatch: React.FC<{
  shape: PartNode['shape'];
  color: string;
  emissive?: string;
}> = ({ shape, color, emissive }) => {
  const shadow = emissive ? `0 0 8px ${emissive}` : '0 2px 6px rgba(0,0,0,0.5)';

  if (shape === 'sphere') {
    return (
      <span
        className="block w-5 h-5 rounded-full border border-white/30"
        style={{
          background: `radial-gradient(circle at 30% 30%, #ffffffaa, ${color} 55%, #020617)`,
          boxShadow: shadow,
        }}
      />
    );
  }

  if (shape === 'cylinder') {
    return (
      <span
        className="block w-4 h-5 rounded-[45%/20%] border border-white/25"
        style={{
          background: `linear-gradient(90deg, #0f172a, ${color} 45%, #ffffff44 65%, ${color})`,
          boxShadow: shadow,
        }}
      />
    );
  }

  if (shape === 'cone') {
    return (
      <span
        className="block w-5 h-5"
        style={{
          clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)',
          background: `linear-gradient(120deg, #ffffff44, ${color} 50%, #020617)`,
          boxShadow: shadow,
        }}
      />
    );
  }

  if (shape === 'pcb' || shape === 'breadboard') {
    return (
      <span
        className="block w-6 h-4 rounded-[3px] border border-white/30 relative"
        style={{
          background: `linear-gradient(135deg, ${color}, #0f172a 140%)`,
          boxShadow: shadow,
        }}
      >
        <span className="absolute inset-x-1 top-0.5 h-[2px] rounded-full bg-amber-300/75" />
        <span className="absolute inset-x-1.5 bottom-0.5 h-[2px] rounded-full bg-amber-300/60" />
      </span>
    );
  }

  return (
    <span
      className="block w-5 h-5 rounded-[4px] border border-white/30"
      style={{
        background: `linear-gradient(145deg, ${color}, #020617 135%)`,
        boxShadow: shadow,
      }}
    />
  );
};

export const MinecraftHotbar: React.FC<MinecraftHotbarProps> = ({
  items,
  activeIndex,
  onSelectSlot,
  onSpawnSlot,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }

      if (e.key >= '1' && e.key <= '9') {
        const slotIndex = Number(e.key) - 1;
        const slotItem = items[slotIndex];
        onSelectSlot(slotIndex);
        if (slotItem) {
          onSpawnSlot(slotItem);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items, onSelectSlot, onSpawnSlot]);

  return (
    <nav
      aria-label="Minecraft-Style Component Hotbar"
      className="inline-flex items-center gap-1 p-1.5 rounded-xl bg-slate-950/80 backdrop-blur-xl border border-cyan-500/35 shadow-[0_8px_32px_rgba(2,6,23,0.75),0_0_24px_rgba(34,211,238,0.14)]"
    >
      {Array.from({ length: SLOT_COUNT }, (_, idx) => {
        const item = items[idx];
        const isActive = idx === activeIndex;
        const tint = item ? CATEGORY_TINT[item.category] : null;

        return (
          <button
            key={item ? `${idx}-${item.id}` : `empty-${idx}`}
            type="button"
            title={
              item
                ? `[${idx + 1}] ${item.name} — Click or press ${idx + 1} to spawn`
                : `[${idx + 1}] Empty Slot`
            }
            onClick={() => {
              onSelectSlot(idx);
              if (item) {
                onSpawnSlot(item);
              }
            }}
            className={`group relative w-[58px] h-[58px] sm:w-[64px] sm:h-[64px] rounded-lg flex flex-col items-center justify-center gap-1 transition-all duration-150 select-none bg-gradient-to-b border ${
              item && tint
                ? `${tint.bg} ${isActive ? 'border-cyan-200 ring-2 ring-cyan-300/80 scale-[1.06] z-10' : `${tint.border} hover:border-cyan-300/60 hover:-translate-y-0.5`}`
                : `from-slate-900/60 to-slate-950/80 ${isActive ? 'border-cyan-300/70 ring-1 ring-cyan-300/60' : 'border-slate-700/60 hover:border-slate-500/70'}`
            } ${isActive && tint ? tint.glow : ''}`}
          >
            {/* Slot Number */}
            <span
              className={`absolute top-0.5 left-1.5 text-[9px] font-mono font-bold leading-none ${
                isActive ? 'text-cyan-200' : 'text-slate-500 group-hover:text-cyan-300/80'
              }`}
            >
              {idx + 1}
            </span>

            {/* Category Dot */}
            {item && tint && (
              <span
                className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${tint.dot}`}
              />
            )}

            {item ? (
              <>
                <div className="mt-1 transition-transform duration-150 group-hover:scale-110">
                  <HotbarSwatch
                    shape={item.shape}
                    color={item.color}
                    emissive={item.emissive}
                  />
                </div>
                <span className="max-w-[54px] truncate text-[9px] font-mono leading-tight text-cyan-50/90">
                  {getShortName(item.name)}
                </span>
              </>
            ) : (
              <span className="text-[9px] font-mono text-slate-600">EMPTY</span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default MinecraftHotbar;
