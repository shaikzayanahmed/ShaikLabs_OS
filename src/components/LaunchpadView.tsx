import React from 'react';
import {
  ArrowRight,
  Boxes,
  Car,
  Cpu,
  Hand,
  Layers,
  PlusSquare,
  Rocket,
  Sparkles,
} from 'lucide-react';
import type { AssemblyDefinition, WorkbenchDomain } from '../types/universal';

export interface LaunchpadViewProps {
  assemblies: AssemblyDefinition[];
  onLaunchAssembly: (id: string) => void;
  onNewBlankDesk: () => void;
  onOpenGuide: () => void;
}

const DOMAIN_META: Record<
  WorkbenchDomain,
  {
    label: string;
    icon: React.FC<{ className?: string }>;
    badgeClass: string;
    iconBgClass: string;
    accentGlow: string;
  }
> = {
  electronics: {
    label: 'Electronics',
    icon: Cpu,
    badgeClass: 'text-[#A78BFA] border-[#8B5CF6]/40 bg-[#7C3AED]/15',
    iconBgClass: 'bg-[#7C3AED]/20 border-[#8B5CF6]/40 text-[#A78BFA]',
    accentGlow: 'group-hover:border-[#A78BFA]/70 group-hover:shadow-[0_0_28px_rgba(124,58,237,0.28)]',
  },
  aerospace: {
    label: 'Aerospace',
    icon: Rocket,
    badgeClass: 'text-[#60A5FA] border-[#3B82F6]/40 bg-[#3B82F6]/15',
    iconBgClass: 'bg-[#3B82F6]/20 border-[#3B82F6]/40 text-[#60A5FA]',
    accentGlow: 'group-hover:border-[#60A5FA]/70 group-hover:shadow-[0_0_28px_rgba(59,130,246,0.28)]',
  },
  automotive: {
    label: 'Automotive',
    icon: Car,
    badgeClass: 'text-[#A78BFA] border-[#8B5CF6]/40 bg-[#7C3AED]/15',
    iconBgClass: 'bg-[#7C3AED]/20 border-[#8B5CF6]/40 text-[#A78BFA]',
    accentGlow: 'group-hover:border-[#A78BFA]/70 group-hover:shadow-[0_0_28px_rgba(139,92,246,0.28)]',
  },
  voxel: {
    label: 'Voxels',
    icon: Boxes,
    badgeClass: 'text-[#60A5FA] border-[#3B82F6]/40 bg-[#3B82F6]/15',
    iconBgClass: 'bg-[#3B82F6]/20 border-[#3B82F6]/40 text-[#60A5FA]',
    accentGlow: 'group-hover:border-[#60A5FA]/70 group-hover:shadow-[0_0_28px_rgba(59,130,246,0.28)]',
  },
};

export const LaunchpadView: React.FC<LaunchpadViewProps> = ({
  assemblies,
  onLaunchAssembly,
  onNewBlankDesk,
  onOpenGuide,
}) => {
  const defaultAssemblyId = assemblies[0]?.id;

  return (
    <div className="relative h-full w-full nebula-grid-bg text-[#F1F5F9] overflow-y-auto overflow-x-hidden flex flex-col">
      {/* Subtle Ambient Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full bg-[#7C3AED]/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-[-120px] w-[420px] h-[320px] rounded-full bg-[#3B82F6]/14 blur-[110px]"
      />

      {/* Top Navigation Pill */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-full hud-panel">
          <span className="w-2 h-2 rounded-full bg-[#8B5CF6] shadow-[0_0_10px_#8B5CF6]" />
          <span className="font-display font-semibold text-sm tracking-wide text-[#F1F5F9]">
            ShaikLab OS
          </span>
          <span className="hidden sm:inline text-[10px] font-mono uppercase tracking-widest text-[#94A3B8] border-l border-[#8B5CF6]/30 pl-2.5">
            Nebula Obsidian
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full hud-panel text-xs font-medium text-[#F1F5F9] hover:border-[#A78BFA]/70 hover:text-[#A78BFA] transition-all cursor-pointer"
        >
          <Hand className="w-3.5 h-3.5 text-[#A78BFA]" />
          <span>Gestures &amp; Voice</span>
        </button>
      </header>

      {/* Main Hero & Modules */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-6 py-10 sm:py-14 flex flex-col justify-center gap-10">
        {/* Hero */}
        <section className="max-w-3xl flex flex-col items-start gap-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#8B5CF6]/40 bg-[#7C3AED]/15 text-[11px] font-mono uppercase tracking-widest text-[#A78BFA]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AR · Hand Gestures · Voice · 3D Simulation</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#F1F5F9] hud-glow-text">
              ShaikLab OS
            </h1>
            <p className="text-lg sm:text-xl font-medium text-[#94A3B8] max-w-2xl leading-relaxed">
              Universal Spatial AR Engineering Desk
            </p>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (defaultAssemblyId) {
                  onLaunchAssembly(defaultAssemblyId);
                } else {
                  onNewBlankDesk();
                }
              }}
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:from-[#8B5CF6] hover:to-[#60A5FA] text-[#F1F5F9] font-display font-semibold text-sm tracking-wide shadow-[0_0_24px_rgba(124,58,237,0.45)] hover:shadow-[0_0_32px_rgba(139,92,246,0.6)] transition-all cursor-pointer border border-[#A78BFA]/40"
            >
              <span>Launch AR Desk</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B122B]/80 hover:bg-[#3B82F6]/20 border border-[#3B82F6]/45 text-[#F1F5F9] font-medium text-sm transition-all cursor-pointer backdrop-blur-md"
            >
              <Hand className="w-4 h-4 text-[#60A5FA]" />
              <span>Gestures &amp; Voice Guide</span>
            </button>

            <button
              type="button"
              onClick={onNewBlankDesk}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B122B]/60 hover:bg-[#7C3AED]/15 border border-[#8B5CF6]/35 hover:border-[#A78BFA]/60 text-[#94A3B8] hover:text-[#F1F5F9] font-medium text-sm transition-all cursor-pointer backdrop-blur-md"
            >
              <PlusSquare className="w-4 h-4 text-[#A78BFA]" />
              <span>Blank Scratch Desk</span>
            </button>
          </div>
        </section>

        {/* 4 Module Cards */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-[#94A3B8] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#8B5CF6]" />
              <span>Engineering Workbenches</span>
            </h2>
            <span className="text-[11px] font-mono text-[#94A3B8]">
              {assemblies.length} modules ready
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {assemblies.slice(0, 4).map((assembly) => {
              const meta = DOMAIN_META[assembly.domain] ?? DOMAIN_META.electronics;
              const Icon = meta.icon;
              const wireCount = assembly.connections?.length ?? 0;

              return (
                <button
                  key={assembly.id}
                  type="button"
                  onClick={() => onLaunchAssembly(assembly.id)}
                  className={`group text-left p-5 rounded-2xl hud-panel flex flex-col gap-4 transition-all duration-200 hover:-translate-y-1 cursor-pointer ${meta.accentGlow}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${meta.iconBgClass}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <h3 className="font-display font-semibold text-base text-[#F1F5F9] group-hover:text-[#A78BFA] transition-colors leading-snug">
                      {assembly.name}
                    </h3>
                    <p className="text-xs text-[#94A3B8] line-clamp-3 leading-relaxed">
                      {assembly.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#8B5CF6]/20 flex items-center justify-between w-full text-[11px] font-mono">
                    <span className="text-[#94A3B8]">
                      <span className="text-[#F1F5F9] font-semibold">
                        {assembly.parts.length}
                      </span>{' '}
                      parts
                      {wireCount > 0 && (
                        <>
                          {' '}
                          · <span className="text-[#60A5FA]">{wireCount}</span> links
                        </>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#A78BFA] font-medium group-hover:translate-x-0.5 transition-transform">
                      Open
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

export default LaunchpadView;
