import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Eye,
  EyeOff,
  Grid,
  Layers,
  Maximize2,
  Minimize2,
  Monitor,
  Smartphone,
  Tablet,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { NonNavCategory, ViewportMode } from '@/types/schema';
import {
  COMPONENT_CATEGORIES,
  getVariantById,
} from '@/modules/component-libraries/components/registry';
import { ComponentRenderer } from '@/modules/component-libraries/components/renderers/ComponentRenderer';
import { PreviewFrame } from '@/modules/preview-engine/PreviewFrame';
import {
  CombinedWebsitePreview,
  type PreviewLayerKey,
  type PreviewRouteMode,
} from '@/modules/preview-engine/CombinedWebsitePreview';
import { resolveDesignContext } from '@/modules/context-resolver';
import { evaluateHciPrinciples } from '@/modules/hci-evaluator';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

const VIEWPORT_WIDTHS: Record<ViewportMode, number> = {
  desktop: 1200,
  tablet: 768,
  mobile: 390,
};

const ZOOM_LEVELS = [50, 75, 100, 125];

export const PreviewStudioView: React.FC = () => {
  const project = useActiveProject();
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const setActiveComponentCategory = useStudioStore((s) => s.setActiveComponentCategory);

  const [mode, setMode] = useState<'combined' | 'components'>('combined');
  const [routeMode, setRouteMode] = useState<PreviewRouteMode>('all');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [zoom, setZoom] = useState<number>(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<'all' | NonNavCategory>('all');
  const [showLayersPanel, setShowLayersPanel] = useState(false);
  const [showGuides, setShowGuides] = useState(false);
  const [showHciLens, setShowHciLens] = useState(false);
  const [hiddenLayers, setHiddenLayers] = useState<Partial<Record<PreviewLayerKey, boolean>>>({});

  const hciReport = useMemo(() => {
    if (!project) return null;
    return evaluateHciPrinciples(resolveDesignContext(project));
  }, [project]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  if (!project) return null;

  const targetWidth = VIEWPORT_WIDTHS[viewport];
  const scale = zoom / 100;

  const toggleLayer = (key: PreviewLayerKey) => {
    setHiddenLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const layerItems: Array<{
    key: PreviewLayerKey;
    label: string;
    count: number;
    onEdit: () => void;
  }> = [
    {
      key: 'navigation',
      label: 'Navigation',
      count: project.selectedNavigation ? 1 : 0,
      onEdit: () => setActiveSection('navigation'),
    },
    {
      key: 'hero',
      label: 'Hero Section',
      count: project.selectedComponents.heroes.length,
      onEdit: () => {
        setActiveComponentCategory('heroes');
        setActiveSection('components');
      },
    },
    {
      key: 'actions',
      label: 'Buttons & Badges',
      count: project.selectedComponents.buttons.length + project.selectedComponents.badges.length,
      onEdit: () => {
        setActiveComponentCategory('buttons');
        setActiveSection('components');
      },
    },
    {
      key: 'cards',
      label: 'Cards',
      count: project.selectedComponents.cards.length,
      onEdit: () => {
        setActiveComponentCategory('cards');
        setActiveSection('components');
      },
    },
    {
      key: 'sections',
      label: 'Landing Sections',
      count: (project.selectedComponents.sections ?? []).length,
      onEdit: () => {
        setActiveComponentCategory('sections');
        setActiveSection('components');
      },
    },
    {
      key: 'apps',
      label: 'App Interfaces',
      count: (project.selectedComponents.apps ?? []).length,
      onEdit: () => {
        setActiveComponentCategory('apps');
        setActiveSection('components');
      },
    },
    {
      key: 'charts',
      label: 'Charts & Data Viz',
      count: (project.selectedComponents.charts ?? []).length,
      onEdit: () => {
        setActiveComponentCategory('charts');
        setActiveSection('components');
      },
    },
    {
      key: 'auth',
      label: 'Auth & Onboarding',
      count: (project.selectedComponents.auth ?? []).length,
      onEdit: () => {
        setActiveComponentCategory('auth');
        setActiveSection('components');
      },
    },
    {
      key: 'content',
      label: 'Content & Disclosure',
      count: (project.selectedComponents.content ?? []).length,
      onEdit: () => {
        setActiveComponentCategory('content');
        setActiveSection('components');
      },
    },
    {
      key: 'states',
      label: 'States & Resilience',
      count: (project.selectedComponents.states ?? []).length,
      onEdit: () => {
        setActiveComponentCategory('states');
        setActiveSection('components');
      },
    },
    {
      key: 'tables',
      label: 'Tables',
      count: project.selectedComponents.tables.length,
      onEdit: () => {
        setActiveComponentCategory('tables');
        setActiveSection('components');
      },
    },
    {
      key: 'forms',
      label: 'Forms',
      count: project.selectedComponents.forms.length,
      onEdit: () => {
        setActiveComponentCategory('forms');
        setActiveSection('components');
      },
    },
    {
      key: 'overlays',
      label: 'Modals & Alerts',
      count:
        project.selectedComponents.modals.length +
        project.selectedComponents.notifications.length,
      onEdit: () => {
        setActiveComponentCategory('modals');
        setActiveSection('components');
      },
    },
    {
      key: 'footer',
      label: 'Footer',
      count: project.selectedComponents.footers.length,
      onEdit: () => {
        setActiveComponentCategory('footers');
        setActiveSection('components');
      },
    },
  ];

  const toolbar = (
    <div className="px-5 py-3 border-b border-black/[0.08] bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-2.5">
        <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
          <button
            type="button"
            onClick={() => setMode('combined')}
            className={`px-3 py-1 rounded-md transition-all ${
              mode === 'combined'
                ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                : 'text-[#5A5E63]'
            }`}
          >
            Combined Website
          </button>
          <button
            type="button"
            onClick={() => setMode('components')}
            className={`px-3 py-1 rounded-md transition-all ${
              mode === 'components'
                ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                : 'text-[#5A5E63]'
            }`}
          >
            Component Level
          </button>
        </div>

        <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
          {(
            [
              ['desktop', 'Desktop', Monitor],
              ['tablet', 'Tablet', Tablet],
              ['mobile', 'Mobile', Smartphone],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewport(id)}
              title={`${label} (${VIEWPORT_WIDTHS[id]}px)`}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
                viewport === id
                  ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                  : 'text-[#5A5E63]'
              }`}
            >
              <Icon size={12.5} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
        <span className="hidden md:inline font-mono text-[11px] text-[#8B8F96] vp-tabular">
          {targetWidth}px
        </span>
      </div>

      <div className="flex items-center gap-2">
        {mode === 'combined' && (
          <div
            role="tablist"
            aria-label="Preview page route"
            className="hidden xl:inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11px]"
          >
            {(
              [
                ['all', 'All'],
                ['landing', 'Landing'],
                ['dashboard', 'Dashboard'],
                ['auth', 'Auth'],
                ['settings', 'Settings'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={routeMode === id}
                onClick={() => setRouteMode(id)}
                className={`px-2 py-1 rounded-md transition-all ${
                  routeMode === id
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63] hover:text-[#1A1C1E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {mode === 'combined' && (
          <>
            <button
              type="button"
              onClick={() => setShowLayersPanel((v) => !v)}
              className={`h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border text-[11.5px] font-medium transition-colors ${
                showLayersPanel
                  ? 'bg-[#6557E8]/[0.09] border-[#6557E8]/40 text-[#6557E8]'
                  : 'border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[#1A1C1E]'
              }`}
            >
              <Layers size={12.5} />
              <span className="hidden sm:inline">Layers</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGuides((v) => !v)}
              className={`h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border text-[11.5px] font-medium transition-colors ${
                showGuides
                  ? 'bg-[#6557E8]/[0.09] border-[#6557E8]/40 text-[#6557E8]'
                  : 'border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[#1A1C1E]'
              }`}
            >
              <Grid size={12.5} />
              <span className="hidden sm:inline">Guides</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHciLens((v) => !v)}
              className={`h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border text-[11.5px] font-medium transition-colors ${
                showHciLens
                  ? 'bg-emerald-600/12 border-emerald-600/35 text-emerald-800'
                  : 'border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[#1A1C1E]'
              }`}
            >
              <Activity size={12.5} />
              <span className="hidden sm:inline">HCI Lens</span>
            </button>
          </>
        )}

        <div className="inline-flex items-center gap-1 rounded-lg border border-black/[0.09] bg-[#F9F9F8] px-1.5 h-8">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => {
              const prev = [...ZOOM_LEVELS].reverse().find((z) => z < zoom);
              if (prev) setZoom(prev);
            }}
            className="w-6 h-6 rounded hover:bg-black/[0.06] flex items-center justify-center text-[#5A5E63]"
          >
            <ZoomOut size={12.5} />
          </button>
          <select
            aria-label="Zoom level"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="bg-transparent text-[11.5px] font-mono vp-tabular text-[#1A1C1E] focus:outline-none"
          >
            {ZOOM_LEVELS.map((z) => (
              <option key={z} value={z}>
                {z}%
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => {
              const next = ZOOM_LEVELS.find((z) => z > zoom);
              if (next) setZoom(next);
            }}
            className="w-6 h-6 rounded hover:bg-black/[0.06] flex items-center justify-center text-[#5A5E63]"
          >
            <ZoomIn size={12.5} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setFullscreen((f) => !f)}
          className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[11.5px] font-medium text-[#1A1C1E]"
        >
          {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          <span className="hidden sm:inline">{fullscreen ? 'Exit' : 'Full Screen'}</span>
        </button>
      </div>
    </div>
  );

  const canvas = (
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {mode === 'combined' && (
        <div className="xl:hidden px-5 py-2 border-b border-black/[0.06] bg-[#FAFAFC] flex items-center gap-1.5 overflow-x-auto shrink-0">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96] mr-1 shrink-0">
            Route
          </span>
          {(
            [
              ['all', 'All'],
              ['landing', 'Landing'],
              ['dashboard', 'Dashboard'],
              ['auth', 'Auth'],
              ['settings', 'Settings'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRouteMode(id)}
              className={`px-2.5 py-1 rounded-md text-[11.5px] shrink-0 transition-all ${
                routeMode === id
                  ? 'bg-[#1A1C1E] text-white font-medium'
                  : 'bg-white border border-black/[0.08] text-[#5A5E63]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="flex-1 flex min-h-0 overflow-hidden">
      {mode === 'combined' && showLayersPanel && (
        <aside className="w-[244px] shrink-0 bg-white border-r border-black/[0.08] flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-black/[0.06]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
              Page Layers
            </div>
            <div className="text-[11px] text-[#8B8F96] mt-0.5">
              Toggle section visibility or jump to edit.
            </div>
          </div>
          <div className="flex-1 overflow-y-auto studio-scrollbar p-2 flex flex-col gap-0.5">
            {layerItems.map((layer) => {
              const hidden = Boolean(hiddenLayers[layer.key]);
              return (
                <div
                  key={layer.key}
                  className="group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-black/[0.04]"
                >
                  <button
                    type="button"
                    onClick={() => toggleLayer(layer.key)}
                    className={`flex items-center gap-2 min-w-0 text-left text-[12px] ${
                      hidden ? 'text-[#8B8F96] line-through' : 'text-[#1A1C1E] font-medium'
                    }`}
                  >
                    {hidden ? (
                      <EyeOff size={13} className="shrink-0 text-[#8B8F96]" />
                    ) : (
                      <Eye size={13} className="shrink-0 text-[#6557E8]" />
                    )}
                    <span className="truncate">{layer.label}</span>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono text-[#8B8F96] vp-tabular">
                      {layer.count}
                    </span>
                    <button
                      type="button"
                      onClick={layer.onEdit}
                      title={`Edit ${layer.label}`}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-black/[0.07] text-[#5A5E63] transition-opacity"
                    >
                      <ArrowUpRight size={11.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}

      <div className="flex-1 overflow-auto studio-scrollbar bg-[#E8E8ED] p-6">
        {mode === 'combined' ? (
          <div className="flex justify-center min-h-full">
            <div
              style={{
                width: targetWidth * scale,
                minHeight: 540,
                position: 'relative',
                transition: 'width 200ms ease',
              }}
            >
              <div
                style={{
                  width: targetWidth,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                  borderRadius: viewport === 'mobile' ? 28 : 14,
                  overflow: 'hidden',
                  border: '1px solid rgba(0,0,0,0.12)',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.12)',
                  background: project.designIdentity.palette.background,
                }}
              >
                <CombinedWebsitePreview
                  project={project}
                  viewport={viewport}
                  routeMode={routeMode}
                  hiddenLayers={hiddenLayers}
                  showGuides={showGuides}
                  showHciLens={showHciLens}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-[1100px] mx-auto flex flex-col gap-5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setFilterCategory('all')}
                className={`px-3 py-1 rounded-full text-[11.5px] font-medium shrink-0 ${
                  filterCategory === 'all' ? 'bg-[#1A1C1E] text-white' : 'bg-white text-[#5A5E63]'
                }`}
              >
                All Selected
              </button>
              {COMPONENT_CATEGORIES.map((cat) => {
                const count = project.selectedComponents[cat.id].length;
                if (count === 0) return null;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilterCategory(cat.id)}
                    className={`px-3 py-1 rounded-full text-[11.5px] font-medium shrink-0 ${
                      filterCategory === cat.id
                        ? 'bg-[#1A1C1E] text-white'
                        : 'bg-white text-[#5A5E63]'
                    }`}
                  >
                    {cat.shortLabel} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {COMPONENT_CATEGORIES.filter(
                (c) => filterCategory === 'all' || filterCategory === c.id,
              ).flatMap((cat) =>
                project.selectedComponents[cat.id].map((inst) => {
                  const def = getVariantById(inst.variantId);
                  if (!def) return null;
                  return (
                    <div
                      key={inst.variantId}
                      className="rounded-2xl bg-white border border-black/[0.08] overflow-hidden"
                    >
                      <div className="px-4 py-2.5 border-b border-black/[0.06] flex items-center justify-between">
                        <div>
                          <span className="text-[12.5px] font-semibold text-[#1A1C1E]">
                            {def.name}
                          </span>
                          <span className="ml-2 text-[10.5px] text-[#8B8F96]">{cat.shortLabel}</span>
                        </div>
                        <span className="font-mono text-[10px] text-[#8B8F96]">{def.id}</span>
                      </div>
                      <PreviewFrame
                        identity={project.designIdentity}
                        className="p-5 flex items-center justify-center min-h-[140px]"
                      >
                        <ComponentRenderer
                          category={cat.id}
                          variantId={inst.variantId}
                          props={{ ...def.defaultProps, ...inst.props }}
                          viewport={viewport}
                        />
                      </PreviewFrame>
                    </div>
                  );
                }),
              )}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-[#E8E8ED]">
        {toolbar}
        {canvas}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-hidden relative">
      {toolbar}
      {canvas}
      {mode === 'combined' && showHciLens && hciReport && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 px-3.5 py-2 rounded-full bg-[#1A1C1E]/95 text-white text-[11.5px] shadow-xl flex items-center gap-3 backdrop-blur-sm">
          <span className="inline-flex items-center gap-1.5 font-medium vp-tabular">
            <span
              className={`w-2 h-2 rounded-full ${
                hciReport.overallScore >= 85
                  ? 'bg-emerald-400'
                  : hciReport.overallScore >= 65
                    ? 'bg-amber-400'
                    : 'bg-red-400'
              }`}
            />
            HCI Score {hciReport.overallScore}/100 ({hciReport.grade})
          </span>
          <span className="text-white/40">|</span>
          <button
            type="button"
            onClick={() => setActiveSection('experience')}
            className="text-sky-300 hover:text-sky-200 font-medium underline underline-offset-2"
          >
            Inspect 9 HCI Laws →
          </button>
        </div>
      )}
    </div>
  );
};
