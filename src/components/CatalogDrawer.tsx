import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import {
  Boxes,
  Cpu,
  FilePlus2,
  Globe,
  Layers,
  Pin,
  Plug,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  CATALOG_ITEMS,
  createPartFromCatalog,
  type CatalogCategory,
  type CatalogItem,
} from '../data/catalog';
import { RealisticPartMesh } from './RealisticPartMesh';
import type { PartNode } from '../types/universal';

export interface CatalogDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSpawnItem: (item: CatalogItem) => void;
  onImportGltf: (file: File) => void;
  onNewBlankDesk: () => void;
  onImportGltfUrl?: (name: string, url: string) => void;
  onPinToHotbar?: (item: CatalogItem) => void;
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
  mcu: 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200',
  sensors: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  actuators: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  robotics: 'border-violet-400/45 bg-violet-500/15 text-violet-200',
  voxels: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
};

const CATEGORY_TILE_ACCENT: Record<CatalogCategory, string> = {
  mcu: 'from-cyan-500/20 to-cyan-950/10 border-cyan-400/35',
  sensors: 'from-emerald-500/20 to-emerald-950/10 border-emerald-400/35',
  actuators: 'from-amber-500/20 to-amber-950/10 border-amber-400/35',
  robotics: 'from-violet-500/20 to-violet-950/10 border-violet-400/35',
  voxels: 'from-sky-500/20 to-sky-950/10 border-sky-400/35',
};

/**
 * Lightweight 2D geometric emblem inside each Minecraft-style slot tile
 * so the grid stays snappy while the single shared WebGL Canvas renders
 * the hovered/selected item in full interactive 3D.
 */
const ShapeEmblem: React.FC<{
  shape: PartNode['shape'];
  color: string;
  emissive?: string;
}> = ({ shape, color, emissive }) => {
  const glow = emissive ? `0 0 12px ${emissive}` : '0 4px 10px rgba(0,0,0,0.45)';

  if (shape === 'sphere') {
    return (
      <div
        className="w-8 h-8 rounded-full border border-white/30"
        style={{
          background: `radial-gradient(circle at 32% 30%, #ffffffaa 0%, ${color} 45%, #020617 100%)`,
          boxShadow: glow,
        }}
      />
    );
  }

  if (shape === 'cylinder') {
    return (
      <div
        className="w-7 h-9 rounded-[45%/18%] border border-white/25 relative overflow-hidden"
        style={{
          background: `linear-gradient(90deg, #0f172a 0%, ${color} 40%, #ffffff44 60%, ${color} 80%, #020617 100%)`,
          boxShadow: glow,
        }}
      >
        <div
          className="absolute top-0 inset-x-0 h-2.5 rounded-full border-b border-white/30"
          style={{ backgroundColor: color, filter: 'brightness(1.25)' }}
        />
      </div>
    );
  }

  if (shape === 'cone') {
    return (
      <div
        className="w-8 h-9 border-b-2 border-white/30"
        style={{
          clipPath: 'polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)',
          background: `linear-gradient(120deg, #ffffff44 0%, ${color} 48%, #020617 100%)`,
          boxShadow: glow,
        }}
      />
    );
  }

  if (shape === 'pcb' || shape === 'breadboard') {
    return (
      <div
        className="w-11 h-7 rounded-[4px] border border-white/30 relative shadow-md flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${color} 0%, #0f172a 140%)`,
          boxShadow: glow,
        }}
      >
        <div className="absolute top-0.5 inset-x-1 flex justify-between">
          <span className="w-1 h-1 rounded-full bg-amber-300/90" />
          <span className="w-1 h-1 rounded-full bg-amber-300/90" />
          <span className="w-1 h-1 rounded-full bg-amber-300/90" />
          <span className="w-1 h-1 rounded-full bg-amber-300/90" />
        </div>
        <div className="w-4 h-3 rounded-[2px] bg-slate-950/75 border border-slate-500/40" />
        <div className="absolute bottom-0.5 inset-x-1 flex justify-between">
          <span className="w-1 h-1 rounded-full bg-amber-300/90" />
          <span className="w-1 h-1 rounded-full bg-amber-300/90" />
          <span className="w-1 h-1 rounded-full bg-amber-300/90" />
        </div>
      </div>
    );
  }

  // Default: isometric-feel voxel / box block
  return (
    <div
      className="w-8 h-8 rounded-[5px] border border-white/30 rotate-3 relative"
      style={{
        background: `linear-gradient(145deg, ${color} 0%, ${color}cc 55%, #020617 125%)`,
        boxShadow: `${glow}, inset 2px 2px 0 rgba(255,255,255,0.22), inset -2px -2px 0 rgba(0,0,0,0.35)`,
      }}
    >
      <div className="w-2.5 h-2.5 rounded-[2px] bg-white/15 absolute top-1 left-1" />
    </div>
  );
};

interface PreviewErrorBoundaryState {
  hasError: boolean;
}

class PreviewErrorBoundary extends React.Component<
  { children: React.ReactNode },
  PreviewErrorBoundaryState
> {
  state: PreviewErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): PreviewErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 bg-slate-950/80 text-cyan-200/75">
          <Cpu className="w-7 h-7 mb-2 text-cyan-400/70" />
          <p className="text-xs font-mono">3D preview unavailable</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const SharedPreviewStage: React.FC<{
  item: CatalogItem;
  hologramMode: boolean;
}> = ({ item, hologramMode }) => {
  const previewPart = useMemo(
    () => createPartFromCatalog(item, [0, 0, 0]),
    [item]
  );

  const autoScale = useMemo(() => {
    const maxDim = Math.max(...item.dimensions, 0.08);
    return Math.min(3.8, 1.55 / maxDim);
  }, [item.dimensions]);

  return (
    <PreviewErrorBoundary>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [2.1, 1.5, 2.3], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        className="w-full h-full"
      >
        <color attach="background" args={['#040b18']} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 6, 4]} intensity={1.3} color="#e0f2fe" />
        <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#22d3ee" />

        <Environment resolution={128} frames={1}>
          <Lightformer
            form="ring"
            intensity={2.2}
            position={[0, 6, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={8}
            color="#bae6fd"
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            position={[5, 2, 4]}
            rotation={[0, -Math.PI / 4, 0]}
            scale={[5, 3, 1]}
            color="#ffffff"
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            position={[-5, 1, -4]}
            rotation={[0, Math.PI * 0.75, 0]}
            scale={[5, 3, 1]}
            color="#22d3ee"
          />
        </Environment>

        <group scale={autoScale} position={[0, 0.05, 0]}>
          <RealisticPartMesh
            part={previewPart}
            hologramMode={hologramMode}
            power={1}
            angleDeg={25}
            rpm={120}
          />
        </group>

        <gridHelper args={[5, 10, '#0ea5e9', '#0f2942']} position={[0, -0.72, 0]} />
        <OrbitControls
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          autoRotate
          autoRotateSpeed={2.2}
          minDistance={1.4}
          maxDistance={5.5}
        />
      </Canvas>
    </PreviewErrorBoundary>
  );
};

export const CatalogDrawer: React.FC<CatalogDrawerProps> = ({
  isOpen,
  onClose,
  onSpawnItem,
  onImportGltf,
  onNewBlankDesk,
  onImportGltfUrl,
  onPinToHotbar,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryTab>('all');
  const [selectedItemId, setSelectedItemId] = useState<string>(
    CATALOG_ITEMS[0]?.id ?? ''
  );
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [hologramPreview, setHologramPreview] = useState(false);

  const [showUrlForm, setShowUrlForm] = useState(false);
  const [modelName, setModelName] = useState('');
  const [modelUrl, setModelUrl] = useState('');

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

  const previewItem = useMemo(() => {
    const targetId = hoveredItemId ?? selectedItemId;
    return (
      CATALOG_ITEMS.find((item) => item.id === targetId) ??
      filteredItems[0] ??
      CATALOG_ITEMS[0]
    );
  }, [hoveredItemId, selectedItemId, filteredItems]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportGltf(file);
    }
    e.target.value = '';
  };

  const handleLoadUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = modelUrl.trim();
    if (!trimmedUrl || !onImportGltfUrl) return;
    const fallbackName =
      trimmedUrl.split('/').pop()?.split('?')[0]?.replace(/\.(glb|gltf)$/i, '') ||
      'Remote 3D Model';
    onImportGltfUrl(modelName.trim() || fallbackName, trimmedUrl);
    setModelName('');
    setModelUrl('');
    setShowUrlForm(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="3D Creative Inventory"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1180px] h-[min(86vh,780px)] flex flex-col rounded-2xl hud-panel overflow-hidden border border-cyan-400/40 shadow-[0_0_50px_rgba(6,182,212,0.22)]"
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-cyan-500/25 bg-slate-950/75">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-400/45 flex items-center justify-center text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.25)]">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold tracking-wider text-cyan-50 hud-glow-text">
                3D CREATIVE INVENTORY
              </h2>
              <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/75">
                ShaikLab OS // Interactive Component Catalog
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onNewBlankDesk}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 transition-all"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Blank Desk</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/40 transition-all"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import .GLB</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => setShowUrlForm((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-medium border transition-all ${
                showUrlForm
                  ? 'bg-violet-500/30 text-violet-100 border-violet-400/60'
                  : 'bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border-violet-400/40'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Paste .GLB URL</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close inventory modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-100 hover:bg-cyan-500/20 border border-transparent hover:border-cyan-500/40 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional Remote GLB URL Loader Form */}
        {showUrlForm && (
          <form
            onSubmit={handleLoadUrl}
            className="px-4 py-2.5 border-b border-violet-400/30 bg-slate-950/90 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <input
              type="text"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              placeholder="Model name (e.g. Rover Wheel)"
              className="sm:w-52 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-violet-400/30 focus:border-violet-400 focus:outline-none text-xs font-mono text-cyan-50 placeholder:text-slate-500"
            />
            <input
              type="url"
              required
              value={modelUrl}
              onChange={(e) => setModelUrl(e.target.value)}
              placeholder="https://... (Sketchfab / Poly.pizza / GitHub .glb URL)"
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-violet-400/30 focus:border-violet-400 focus:outline-none text-xs font-mono text-cyan-50 placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!onImportGltfUrl || !modelUrl.trim()}
              className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-violet-500/25 hover:bg-violet-500/40 disabled:opacity-45 disabled:cursor-not-allowed text-violet-100 border border-violet-400/50 transition-all"
            >
              Load Model
            </button>
          </form>
        )}

        {/* Minecraft-Style Category Tabs + Search Bar */}
        <div className="px-4 py-2.5 border-b border-cyan-500/20 bg-slate-950/55 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono font-semibold uppercase tracking-wide transition-all border ${
                    isActive
                      ? 'bg-cyan-500/25 text-cyan-50 border-cyan-300/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_0_12px_rgba(34,211,238,0.28)]'
                      : 'bg-slate-900/75 text-slate-400 border-slate-700/70 hover:text-cyan-200 hover:border-cyan-500/40'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative md:w-72">
            <Search className="w-3.5 h-3.5 text-cyan-400/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search blocks, MCUs, sensors..."
              className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-slate-950/85 border border-cyan-500/30 focus:border-cyan-400 focus:outline-none text-xs font-mono text-cyan-50 placeholder:text-slate-500"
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
        </div>

        {/* Main Split Body: Left Inventory Grid + Right Shared 3D Preview Stage */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* Left: Minecraft-Style Component Tile Grid */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3.5">
            {filteredItems.length === 0 ? (
              <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center px-4 rounded-xl border border-dashed border-cyan-500/25 bg-slate-950/40">
                <p className="text-sm font-mono text-cyan-200/85">
                  No matching inventory items
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Try switching category tabs or clearing your search query.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
                {filteredItems.map((item) => {
                  const isSelected = selectedItemId === item.id;
                  const isPreviewed = previewItem?.id === item.id;
                  const portCount = item.ports?.length ?? 0;
                  const badgeClass = CATEGORY_BADGE_CLASSES[item.category];
                  const tileAccent = CATEGORY_TILE_ACCENT[item.category];

                  return (
                    <div
                      key={item.id}
                      onMouseEnter={() => setHoveredItemId(item.id)}
                      onMouseLeave={() => setHoveredItemId(null)}
                      onClick={() => setSelectedItemId(item.id)}
                      className={`group relative rounded-xl p-2.5 flex flex-col gap-2 cursor-pointer transition-all border bg-gradient-to-b ${tileAccent} ${
                        isSelected
                          ? 'ring-2 ring-cyan-300/80 border-cyan-300/80 shadow-[0_0_18px_rgba(34,211,238,0.28)]'
                          : isPreviewed
                            ? 'border-cyan-400/60 bg-slate-900/90'
                            : 'bg-slate-950/70 hover:border-cyan-400/50'
                      }`}
                    >
                      {/* Top row: Category Badge + Pin Button */}
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${badgeClass}`}
                        >
                          {CATEGORY_LABELS[item.category]}
                        </span>
                        {onPinToHotbar && (
                          <button
                            type="button"
                            title="Pin to Hotbar"
                            onClick={(e) => {
                              e.stopPropagation();
                              onPinToHotbar(item);
                            }}
                            className="p-1 rounded-md text-slate-400 hover:text-amber-200 hover:bg-amber-500/20 border border-transparent hover:border-amber-400/40 transition-colors"
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {/* Slot Emblem */}
                      <div className="h-14 rounded-lg bg-slate-950/75 border border-white/10 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] flex items-center justify-center relative overflow-hidden">
                        <div className="transition-transform duration-200 group-hover:scale-110">
                          <ShapeEmblem
                            shape={item.shape}
                            color={item.color}
                            emissive={item.emissive}
                          />
                        </div>
                        <span className="absolute bottom-1 right-1.5 inline-flex items-center gap-0.5 text-[9px] font-mono text-cyan-200/80">
                          <Plug className="w-2.5 h-2.5 text-cyan-400/80" />
                          {portCount}
                        </span>
                      </div>

                      {/* Item Title */}
                      <div className="min-w-0">
                        <h3 className="text-[11px] font-semibold text-cyan-50 truncate">
                          {item.name}
                        </h3>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          {item.description}
                        </p>
                      </div>

                      {/* Spawn Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItemId(item.id);
                          onSpawnItem(item);
                        }}
                        className="mt-auto w-full inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-mono font-semibold bg-cyan-500/15 hover:bg-cyan-500/35 text-cyan-100 border border-cyan-400/45 transition-all"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Spawn</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Shared Interactive 3D Preview Stage */}
          <aside className="lg:w-[340px] shrink-0 border-t lg:border-t-0 lg:border-l border-cyan-500/25 bg-slate-950/75 flex flex-col">
            <div className="px-3.5 py-2.5 border-b border-cyan-500/20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-200 truncate">
                  3D Live Preview
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHologramPreview((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border transition-colors ${
                  hologramPreview
                    ? 'bg-cyan-500/25 text-cyan-100 border-cyan-300/60'
                    : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-cyan-200'
                }`}
              >
                <Layers className="w-3 h-3" />
                {hologramPreview ? 'Holo' : 'PBR'}
              </button>
            </div>

            {/* Single Shared WebGL Canvas */}
            <div className="relative h-56 lg:h-64 w-full bg-[#040b18] border-b border-cyan-500/20">
              {previewItem && (
                <SharedPreviewStage
                  item={previewItem}
                  hologramMode={hologramPreview}
                />
              )}
              <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[9px] font-mono text-cyan-300/70">
                <span>DRAG TO ORBIT • SCROLL ZOOM</span>
                <span>1x WEBGL STAGE</span>
              </div>
            </div>

            {/* Previewed Item Details & Specs */}
            {previewItem && (
              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 flex flex-col gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${CATEGORY_BADGE_CLASSES[previewItem.category]}`}
                    >
                      {CATEGORY_LABELS[previewItem.category]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
                      <Plug className="w-3 h-3 text-cyan-400/80" />
                      {previewItem.ports.length}{' '}
                      {previewItem.ports.length === 1 ? 'port' : 'ports'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-cyan-50">
                    {previewItem.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {previewItem.description}
                  </p>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(previewItem.specs).map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-lg px-2 py-1.5 bg-slate-900/75 border border-cyan-500/15"
                    >
                      <div className="text-[9px] font-mono uppercase text-slate-500 truncate">
                        {key}
                      </div>
                      <div className="text-[11px] font-mono text-cyan-100 truncate">
                        {value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="mt-auto pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSpawnItem(previewItem)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-bold bg-cyan-500/25 hover:bg-cyan-500/40 text-cyan-50 border border-cyan-300/60 shadow-[0_0_16px_rgba(34,211,238,0.2)] transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Spawn to Desk</span>
                  </button>
                  {onPinToHotbar && (
                    <button
                      type="button"
                      onClick={() => onPinToHotbar(previewItem)}
                      title="Pin to 1-9 Hotbar"
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 border border-amber-400/45 transition-all"
                    >
                      <Pin className="w-3.5 h-3.5" />
                      <span>Pin</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Footer Telemetry */}
        <div className="px-4 py-2 border-t border-cyan-500/20 bg-slate-950/75 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>
            SHOWING {filteredItems.length} / {CATALOG_ITEMS.length} COMPONENTS
          </span>
          <span className="text-cyan-400/80">
            HOVER TO INSPECT • CLICK SPAWN • ESC TO CLOSE
          </span>
        </div>
      </div>
    </div>
  );
};

export default CatalogDrawer;
