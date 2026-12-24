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
    border: 'border-[#8B5CF6]/40',
    dot: 'bg-[#A78BFA]',
    bg: 'from-[#7C3AED]/20 to-[#050816]/90',
    glow: 'shadow-[0_0_16px_rgba(139,92,246,0.5)]',
  },
  sensors: {
    border: 'border-[#3B82F6]/40',
    dot: 'bg-[#60A5FA]',
    bg: 'from-[#3B82F6]/20 to-[#050816]/90',
    glow: 'shadow-[0_0_16px_rgba(59,130,246,0.5)]',
  },
  actuators: {
    border: 'border-[#A78BFA]/40',
    dot: 'bg-[#A78BFA]',
    bg: 'from-[#8B5CF6]/20 to-[#050816]/90',
    glow: 'shadow-[0_0_16px_rgba(167,139,250,0.5)]',
  },
  robotics: {
    border: 'border-[#8B5CF6]/45',
    dot: 'bg-[#8B5CF6]',
    bg: 'from-[#7C3AED]/22 to-[#050816]/90',
    glow: 'shadow-[0_0_16px_rgba(124,58,237,0.55)]',
  },
  voxels: {
    border: 'border-[#60A5FA]/40',
    dot: 'bg-[#60A5FA]',
    bg: 'from-[#3B82F6]/18 to-[#050816]/90',
    glow: 'shadow-[0_0_16px_rgba(96,165,250,0.5)]',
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
  const shadow = emissive ? `0 0 8px ${emissive}` : '0 2px 6px rgba(5,8,22,0.7)';

  if (shape === 'sphere') {
    return (
      <span
        className="block w-5 h-5 rounded-full border border-[#F1F5F9]/30"
        style={{
          background: `radial-gradient(circle at 30% 30%, #ffffffaa, ${color} 55%, #050816)`,
          boxShadow: shadow,
        }}
      />
    );
  }

  if (shape === 'cylinder') {
    return (
      <span
        className="block w-4 h-5 rounded-[45%/20%] border border-[#F1F5F9]/25"
        style={{
          background: `linear-gradient(90deg, #0B122B, ${color} 45%, #ffffff44 65%, ${color})`,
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
          background: `linear-gradient(120deg, #ffffff44, ${color} 50%, #050816)`,
          boxShadow: shadow,
        }}
      />
    );
  }

  if (shape === 'pcb' || shape === 'breadboard') {
    return (
      <span
        className="block w-6 h-4 rounded-[3px] border border-[#F1F5F9]/30 relative"
        style={{
          background: `linear-gradient(135deg, ${color}, #0B122B 140%)`,
          boxShadow: shadow,
        }}
      >
        <span className="absolute inset-x-1 top-0.5 h-[2px] rounded-full bg-[#A78BFA]/75" />
        <span className="absolute inset-x-1.5 bottom-0.5 h-[2px] rounded-full bg-[#60A5FA]/70" />
      </span>
    );
  }

  return (
    <span
      className="block w-5 h-5 rounded-[4px] border border-[#F1F5F9]/30"
      style={{
        background: `linear-gradient(145deg, ${color}, #050816 135%)`,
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
      className="inline-flex items-center gap-1 p-1.5 rounded-xl bg-[#0B122B]/80 backdrop-blur-xl border border-[#8B5CF6]/35 shadow-[0_8px_32px_rgba(5,8,22,0.8),0_0_24px_rgba(124,58,237,0.2)]"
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
            className={`group relative w-[58px] h-[58px] sm:w-[64px] sm:h-[64px] rounded-lg flex flex-col items-center justify-center gap-1 transition-all duration-150 select-none bg-gradient-to-b border cursor-pointer ${
              item && tint
                ? `${tint.bg} ${isActive ? 'border-[#A78BFA] ring-2 ring-[#8B5CF6]/80 scale-[1.06] z-10' : `${tint.border} hover:border-[#A78BFA]/70 hover:-translate-y-0.5`}`
                : `from-[#0B122B]/70 to-[#050816]/85 ${isActive ? 'border-[#A78BFA]/80 ring-1 ring-[#8B5CF6]/65' : 'border-[#8B5CF6]/20 hover:border-[#60A5FA]/50'}`
            } ${isActive && tint ? tint.glow : ''}`}
          >
            {/* Slot Number */}
            <span
              className={`absolute top-0.5 left-1.5 text-[9px] font-mono font-bold leading-none ${
                isActive ? 'text-[#A78BFA]' : 'text-[#94A3B8]/80 group-hover:text-[#A78BFA]'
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
                <span className="max-w-[54px] truncate text-[9px] font-mono leading-tight text-[#F1F5F9]/90">
                  {getShortName(item.name)}
                </span>
              </>
            ) : (
              <span className="text-[9px] font-mono text-[#94A3B8]/45">EMPTY</span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default MinecraftHotbar;
