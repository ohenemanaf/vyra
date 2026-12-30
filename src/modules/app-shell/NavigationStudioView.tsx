import React, { useEffect, useMemo, useState } from 'react';
import { Check, Monitor, Search, Smartphone, Tablet } from 'lucide-react';
import { NAVIGATION_VARIANTS } from '@/modules/component-libraries/navigation/definitions';
import { NavigationPreview } from '@/modules/component-libraries/navigation/NavigationPreview';
import { PreviewFrame } from '@/modules/preview-engine/PreviewFrame';
import { PropertyInspector } from './PropertyInspector';
import { PromptSpecPanel } from './PromptSpecPanel';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { ViewportMode } from '@/types/schema';

const NAV_FILTERS = [
  { id: 'all', label: `All (${NAVIGATION_VARIANTS.length})` },
  { id: 'top-bar', label: 'Top Bar' },
  { id: 'sidebar', label: 'Sidebar / Rail' },
  { id: 'wayfinding', label: 'Wayfinding' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'command', label: 'Command' },
  { id: 'drawer', label: 'Drawer' },
];

export const NavigationStudioView: React.FC = () => {
  const project = useActiveProject();
  const selectNavigation = useStudioStore((s) => s.selectNavigation);
  const updateNavigationProp = useStudioStore((s) => s.updateNavigationProp);
  const resetNavigationProps = useStudioStore((s) => s.resetNavigationProps);
  const pendingFocusVariantId = useStudioStore((s) => s.pendingFocusVariantId);
  const clearPendingFocusVariant = useStudioStore((s) => s.clearPendingFocusVariant);

  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [inspectorTab, setInspectorTab] = useState<'props' | 'spec'>('props');
  const [query, setQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [focusedId, setFocusedId] = useState<string | null>(null);

  useEffect(() => {
    if (pendingFocusVariantId && NAVIGATION_VARIANTS.some((v) => v.id === pendingFocusVariantId)) {
      setFocusedId(pendingFocusVariantId);
      clearPendingFocusVariant();
    }
  }, [clearPendingFocusVariant, pendingFocusVariantId]);

  const filteredVariants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NAVIGATION_VARIANTS.filter((v) => {
      const tags = v.promptSpec.tags ?? [];
      if (tagFilter === 'sidebar' && !tags.includes('sidebar') && !tags.includes('icon-rail')) return false;
      if (tagFilter === 'top-bar' && (tags.includes('sidebar') || tags.includes('icon-rail'))) return false;
      if (
        tagFilter !== 'all' &&
        tagFilter !== 'sidebar' &&
        tagFilter !== 'top-bar' &&
        !tags.includes(tagFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.bestFor.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [query, tagFilter]);

  if (!project) return null;

  const activeVariantId =
    focusedId ?? project.selectedNavigation?.variantId ?? NAVIGATION_VARIANTS[0].id;
  const activeDef =
    NAVIGATION_VARIANTS.find((v) => v.id === activeVariantId) ?? NAVIGATION_VARIANTS[0];
  const activeProps = {
    ...activeDef.defaultProps,
    ...(project.selectedNavigation?.variantId === activeDef.id
      ? project.selectedNavigation.props
      : {}),
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* Main Variant Gallery */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-black/[0.07] bg-white/80 flex flex-col gap-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[19px] font-semibold tracking-[-0.02em] text-[#171923]">
                Navigation Studio
              </h1>
              <p className="text-[12px] text-[#818597]">
                {NAVIGATION_VARIANTS.length} distinct navigation architectures rendered with your active Design Identity.
              </p>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11.5px] shrink-0">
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
                    viewport === id
                      ? 'bg-white text-[#171923] font-medium shadow-xs'
                      : 'text-[#515466]'
                  }`}
                >
                  <Icon size={12} /> <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {NAV_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTagFilter(f.id)}
                  className={`px-2.5 py-1 rounded-full text-[11.5px] whitespace-nowrap transition-colors ${
                    tagFilter === f.id
                      ? 'bg-[#171923] text-white font-medium'
                      : 'bg-black/[0.045] text-[#515466] hover:bg-black/[0.08]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative w-56">
              <Search size={12.5} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#818597]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter navigation…"
                className="w-full h-7 pl-7 pr-2.5 text-[11.5px] bg-[#F7F8FC] border border-black/[0.08] rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#6557E8]/25"
              />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto studio-scrollbar p-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredVariants.map((variant) => {
              const isSelected = project.selectedNavigation?.variantId === variant.id;
              const isFocused = activeDef.id === variant.id;
              const previewProps = isSelected
                ? { ...variant.defaultProps, ...project.selectedNavigation?.props }
                : variant.defaultProps;

              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => {
                    selectNavigation(variant.id);
                    setFocusedId(variant.id);
                  }}
                  className={`text-left rounded-2xl bg-white border overflow-hidden transition-all flex flex-col ${
                    isSelected
                      ? 'border-[#6557E8] ring-1 ring-[#6557E8]/20 shadow-sm'
                      : isFocused
                        ? 'border-[#6557E8]/50'
                        : 'border-black/[0.08] hover:border-black/[0.18]'
                  }`}
                >
                  <div className="bg-[#F2F2F5] p-3 border-b border-black/[0.06] flex items-center justify-center">
                    <PreviewFrame
                      identity={project.designIdentity}
                      className={`rounded-xl border overflow-hidden transition-all ${
                        viewport === 'mobile'
                          ? 'w-[300px]'
                          : viewport === 'tablet'
                            ? 'w-[440px] max-w-full'
                            : 'w-full'
                      }`}
                      style={{ borderColor: 'var(--vp-border)' }}
                    >
                      <NavigationPreview
                        variantId={variant.id}
                        props={previewProps}
                        viewport={viewport}
                        compact
                      />
                    </PreviewFrame>
                  </div>

                  <div className="p-4 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-[#171923]">
                        {variant.name}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#6557E8] text-white shrink-0">
                          <Check size={10} /> Selected
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#515466] leading-relaxed">
                      {variant.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {variant.bestFor.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#F7F8FC] text-[#515466]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {filteredVariants.length === 0 && (
            <div className="py-16 text-center text-[12.5px] text-[#818597]">
              No navigation variants match your filter.
            </div>
          )}
        </div>
      </div>

      {/* Right Inspector */}
      <aside className="w-[310px] shrink-0 border-l border-black/[0.08] bg-white flex flex-col overflow-hidden">
        <div className="p-2.5 border-b border-black/[0.07]">
          <div className="grid grid-cols-2 p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
            <button
              type="button"
              onClick={() => setInspectorTab('props')}
              className={`py-1 rounded-md transition-all ${
                inspectorTab === 'props'
                  ? 'bg-white text-[#171923] font-medium shadow-xs'
                  : 'text-[#515466]'
              }`}
            >
              Properties
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab('spec')}
              className={`py-1 rounded-md transition-all ${
                inspectorTab === 'spec'
                  ? 'bg-white text-[#171923] font-medium shadow-xs'
                  : 'text-[#515466]'
              }`}
            >
              Prompt Spec
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto studio-scrollbar p-4">
          {inspectorTab === 'props' ? (
            <PropertyInspector
              title={activeDef.name}
              subtitle="Live changes reflect immediately in the preview and compiled prompt."
              schema={activeDef.propsSchema}
              values={activeProps}
              onChange={(key, value) => {
                if (project.selectedNavigation?.variantId !== activeDef.id) {
                  selectNavigation(activeDef.id);
                }
                updateNavigationProp(key, value);
              }}
              onReset={resetNavigationProps}
            />
          ) : (
            <PromptSpecPanel definition={activeDef} />
          )}
        </div>
      </aside>
    </div>
  );
};
