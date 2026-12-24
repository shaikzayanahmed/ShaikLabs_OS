import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Boxes,
  FilePlus2,
  Plug,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  CATALOG_ITEMS,
  type CatalogCategory,
  type CatalogItem,
} from '../data/catalog';

export interface CatalogDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSpawnItem: (item: CatalogItem) => void;
  onImportGltf: (file: File) => void;
  onNewBlankDesk: () => void;
}

type CategoryTab = 'all' | CatalogCategory;

const CATEGORY_TABS: { id: CategoryTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'mcu', label: 'MCU' },
  { id: 'sensors', label: 'Sensors' },
  { id: 'actuators', label: 'Actuators' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'voxels', label: 'Voxels' },
];

const CATEGORY_LABELS: Record<CatalogCategory, string> = {
  mcu: 'MCU',
  sensors: 'Sensors',
  actuators: 'Actuators',
  robotics: 'Robotics',
  voxels: 'Voxels',
};

const CATEGORY_BADGE_CLASSES: Record<CatalogCategory, string> = {
  mcu: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  sensors: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  actuators: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  robotics: 'border-violet-400/40 bg-violet-500/15 text-violet-200',
  voxels: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
};

export const CatalogDrawer: React.FC<CatalogDrawerProps> = ({
  isOpen,
  onClose,
  onSpawnItem,
  onImportGltf,
  onNewBlankDesk,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryTab>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [activeCategory, searchQuery]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportGltf(file);
    }
    e.target.value = '';
  };

  return (
    <aside
      aria-label="Part Catalog Drawer"
      className="fixed inset-y-4 left-4 z-40 w-[370px] max-w-[calc(100vw-2rem)] flex flex-col rounded-2xl hud-panel overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-500/25 bg-slate-950/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <Boxes className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-wide text-cyan-100 hud-glow-text">
              PART CATALOG
            </h2>
            <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/70">
              ShaikLab // Spawn &amp; Import
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close catalog drawer"
          className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-200 hover:bg-cyan-500/15 border border-transparent hover:border-cyan-500/30 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Top Action Bar */}
      <div className="grid grid-cols-2 gap-2 px-3 pt-3 pb-2 border-b border-cyan-500/15 bg-slate-950/35">
        <button
          type="button"
          onClick={onNewBlankDesk}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 transition-all shadow-[0_0_12px_rgba(16,185,129,0.12)]"
        >
          <FilePlus2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Blank Scratch Desk</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/40 transition-all shadow-[0_0_12px_rgba(34,211,238,0.12)]"
        >
          <Upload className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Import .GLB/.GLTF</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Search & Category Tabs */}
      <div className="px-3 pt-3 pb-2 space-y-2.5 border-b border-cyan-500/20">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-cyan-400/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search components, MCUs, voxels..."
            className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-slate-950/75 border border-cyan-500/30 focus:border-cyan-400 focus:outline-none text-xs text-cyan-50 placeholder:text-slate-500 font-mono"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-all border ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-100 border-cyan-400/60 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
                    : 'bg-slate-950/55 text-slate-400 border-cyan-500/15 hover:text-cyan-200 hover:border-cyan-500/35'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Catalog Items List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredItems.length === 0 ? (
          <div className="h-40 flex flex-col items-center justify-center text-center px-4 rounded-xl border border-dashed border-cyan-500/20 bg-slate-950/40">
            <p className="text-xs font-mono text-cyan-200/80">
              No matching catalog parts
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Try another category or clear your search filter.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const portCount = item.ports?.length ?? 0;
            const badgeClass =
              CATEGORY_BADGE_CLASSES[item.category] ??
              'border-cyan-400/40 bg-cyan-500/15 text-cyan-200';

            return (
              <div
                key={item.id}
                className="rounded-xl border border-cyan-500/20 bg-slate-950/65 hover:border-cyan-400/50 hover:bg-slate-900/80 transition-all p-2.5 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0 border border-white/25"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs font-medium text-cyan-50 truncate">
                      {item.name}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400 truncate">
                    {item.description}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${badgeClass}`}
                    >
                      {CATEGORY_LABELS[item.category]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                      <Plug className="w-3 h-3 text-cyan-400/75" />
                      {portCount} {portCount === 1 ? 'port' : 'ports'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSpawnItem(item)}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/45 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Spawn</span>
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Telemetry */}
      <div className="px-3 py-2 border-t border-cyan-500/20 bg-slate-950/60 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span>
          SHOWING {filteredItems.length} / {CATALOG_ITEMS.length}
        </span>
        <span className="text-cyan-400/80">ESC TO CLOSE</span>
      </div>
    </aside>
  );
};

export default CatalogDrawer;
