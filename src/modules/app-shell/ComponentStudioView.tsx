import React, { useEffect, useMemo, useState } from 'react';
import { Check, Monitor, Plus, Search, Smartphone } from 'lucide-react';
import {
  COMPONENT_CATEGORIES,
  getCategoryMeta,
  getVariantsByCategory,
} from '@/modules/component-libraries/components/registry';
import { ComponentRenderer } from '@/modules/component-libraries/components/renderers/ComponentRenderer';
import { PreviewFrame } from '@/modules/preview-engine/PreviewFrame';
import { PropertyInspector } from './PropertyInspector';
import { PromptSpecPanel } from './PromptSpecPanel';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { ViewportMode } from '@/types/schema';

export const ComponentStudioView: React.FC = () => {
  const project = useActiveProject();
  const activeCategory = useStudioStore((s) => s.activeComponentCategory);
  const setActiveCategory = useStudioStore((s) => s.setActiveComponentCategory);
  const toggleComponentVariant = useStudioStore((s) => s.toggleComponentVariant);
  const updateComponentProp = useStudioStore((s) => s.updateComponentProp);
  const resetComponentProps = useStudioStore((s) => s.resetComponentProps);
  const pendingFocusVariantId = useStudioStore((s) => s.pendingFocusVariantId);
  const clearPendingFocusVariant = useStudioStore((s) => s.clearPendingFocusVariant);

  const [focusedVariantId, setFocusedVariantId] = useState<string>('');
  const [inspectorTab, setInspectorTab] = useState<'props' | 'spec'>('props');
  const [query, setQuery] = useState('');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [viewport, setViewport] = useState<ViewportMode>('desktop');

  const variants = getVariantsByCategory(activeCategory);
  const catMeta = getCategoryMeta(activeCategory);
  const showViewportToggle =
    activeCategory === 'heroes' ||
    activeCategory === 'sections' ||
    activeCategory === 'apps' ||
    activeCategory === 'forms' ||
    activeCategory === 'tables' ||
    activeCategory === 'footers';

  useEffect(() => {
    if (!project) return;
    if (pendingFocusVariantId && variants.some((v) => v.id === pendingFocusVariantId)) {
      setFocusedVariantId(pendingFocusVariantId);
      clearPendingFocusVariant();
      return;
    }
    const selectedInCat = project.selectedComponents[activeCategory] ?? [];
    if (selectedInCat.length > 0 && variants.some((v) => v.id === selectedInCat[0].variantId)) {
      setFocusedVariantId(selectedInCat[0].variantId);
    } else if (variants[0]) {
      setFocusedVariantId(variants[0].id);
    }
  }, [activeCategory, clearPendingFocusVariant, pendingFocusVariantId, project?.id]);

  const selectedList = project?.selectedComponents[activeCategory] ?? [];

  const filteredVariants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return variants.filter((v) => {
      const isSelected = selectedList.some((i) => i.variantId === v.id);
      if (selectedOnly && !isSelected) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.bestFor.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [query, selectedList, selectedOnly, variants]);

  if (!project) return null;

  const focusedDef = variants.find((v) => v.id === focusedVariantId) ?? variants[0];
  const focusedInstance = selectedList.find((i) => i.variantId === focusedDef?.id);
  const focusedProps = focusedDef
    ? { ...focusedDef.defaultProps, ...(focusedInstance?.props ?? {}) }
    : {};

  return (
    <div className="h-full flex overflow-hidden">
      {/* Main Area */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Category Bar */}
        <div className="px-6 pt-4 pb-3 border-b border-black/[0.07] bg-white/80 shrink-0 flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[19px] font-semibold tracking-[-0.02em] text-[#171923]">
                Component Studio
              </h1>
              <p className="text-[12px] text-[#818597]">
                {catMeta.description} ({catMeta.selectionMode === 'single' ? 'Single select' : 'Multi-select'})
              </p>
            </div>

            <div className="flex items-center gap-2">
              {showViewportToggle && (
                <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setViewport('desktop')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${
                      viewport === 'desktop' ? 'bg-white font-medium shadow-xs' : 'text-[#515466]'
                    }`}
                  >
                    <Monitor size={11.5} /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport('mobile')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${
                      viewport === 'mobile' ? 'bg-white font-medium shadow-xs' : 'text-[#515466]'
                    }`}
                  >
                    <Smartphone size={11.5} /> Mobile
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedOnly((v) => !v)}
                className={`h-7 px-2.5 rounded-lg text-[11px] font-medium border transition-colors ${
                  selectedOnly
                    ? 'bg-[#6557E8] text-white border-[#6557E8]'
                    : 'bg-[#F7F8FC] text-[#515466] border-black/[0.08] hover:text-[#171923]'
                }`}
              >
                Selected only
              </button>

              <div className="relative w-44">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#818597]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${catMeta.shortLabel.toLowerCase()}…`}
                  className="w-full h-7 pl-7 pr-2.5 text-[11.5px] bg-[#F7F8FC] border border-black/[0.08] rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#6557E8]/25"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 studio-scrollbar">
            {COMPONENT_CATEGORIES.map((cat) => {
              const count = (project.selectedComponents[cat.id] ?? []).length;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setQuery('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] whitespace-nowrap transition-colors shrink-0 ${
                    active
                      ? 'bg-[#171923] text-white font-medium'
                      : 'text-[#515466] bg-black/[0.04] hover:bg-black/[0.08]'
                  }`}
                >
                  <span>{cat.shortLabel}</span>
                  {count > 0 && (
                    <span
                      className={`text-[10px] vp-tabular px-1.5 py-0.2 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-white text-[#171923]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Variants Grid */}
        <div className="flex-1 overflow-y-auto studio-scrollbar p-6">
          <div
            className={`grid gap-4 ${
              activeCategory === 'sections' || activeCategory === 'apps'
                ? 'grid-cols-1'
                : activeCategory === 'heroes' || activeCategory === 'tables' || activeCategory === 'footers'
                  ? 'grid-cols-1 xl:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {filteredVariants.map((variant) => {
              const selectedInst = selectedList.find((i) => i.variantId === variant.id);
              const isSelected = Boolean(selectedInst);
              const isFocused = focusedDef?.id === variant.id;
              const renderProps = {
                ...variant.defaultProps,
                ...(selectedInst?.props ?? {}),
              };

              return (
                <div
                  key={variant.id}
                  onClick={() => setFocusedVariantId(variant.id)}
                  className={`rounded-2xl bg-white border overflow-hidden flex flex-col transition-all cursor-pointer ${
                    isFocused
                      ? 'border-[#6557E8] ring-1 ring-[#6557E8]/20 shadow-sm'
                      : isSelected
                        ? 'border-[#6557E8]/45'
                        : 'border-black/[0.08] hover:border-black/[0.16]'
                  }`}
                >
                  {/* Live Token-Driven Stage */}
                  <div className="bg-[#F2F2F5] border-b border-black/[0.06] p-4 min-h-[140px] flex items-center justify-center">
                    <PreviewFrame
                      identity={project.designIdentity}
                      className={`rounded-xl border overflow-hidden transition-all ${
                        activeCategory === 'buttons' ||
                        activeCategory === 'badges' ||
                        activeCategory === 'icons'
                          ? 'p-5 flex items-center justify-center min-w-[200px]'
                          : showViewportToggle && viewport === 'mobile'
                            ? 'w-[300px] max-w-full'
                            : 'w-full'
                      } ${
                        activeCategory === 'modals' ||
                        activeCategory === 'notifications' ||
                        activeCategory === 'cards' ||
                        activeCategory === 'forms' ||
                        activeCategory === 'auth' ||
                        activeCategory === 'content' ||
                        activeCategory === 'states'
                          ? 'p-4 flex items-center justify-center'
                          : ''
                      }`}
                      style={{ borderColor: 'var(--vp-border)' }}
                    >
                      <ComponentRenderer
                        category={activeCategory}
                        variantId={variant.id}
                        props={renderProps}
                        viewport={showViewportToggle ? viewport : 'desktop'}
                        compact
                      />
                    </PreviewFrame>
                  </div>

                  {/* Metadata & Selection Control */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[13.5px] font-semibold text-[#171923]">
                          {variant.name}
                        </h3>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleComponentVariant(activeCategory, variant.id);
                            setFocusedVariantId(variant.id);
                          }}
                          className={`h-7 px-2.5 inline-flex items-center gap-1 rounded-lg text-[11px] font-medium transition-colors shrink-0 ${
                            isSelected
                              ? 'bg-[#6557E8] text-white hover:bg-[#5144CB]'
                              : 'bg-[#F7F8FC] text-[#171923] hover:bg-black/[0.09]'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check size={11} /> Selected
                            </>
                          ) : (
                            <>
                              <Plus size={11} /> Select
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[11.5px] text-[#515466] mt-1 leading-relaxed">
                        {variant.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {variant.bestFor.map((b) => (
                        <span
                          key={b}
                          className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#F7F8FC] text-[#515466]"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {filteredVariants.length === 0 && (
            <div className="py-16 text-center text-[12.5px] text-[#818597]">
              No variants match your current filter.
            </div>
          )}
        </div>
      </div>

      {/* Right Property / Spec Inspector */}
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
          {focusedDef ? (
            inspectorTab === 'props' ? (
              <div className="flex flex-col gap-3">
                {!focusedInstance && (
                  <div className="p-2.5 rounded-xl bg-[#6557E8]/[0.07] border border-[#6557E8]/20 text-[11px] text-[#5144CB] flex items-center justify-between gap-2">
                    <span>Not in project yet.</span>
                    <button
                      type="button"
                      onClick={() => toggleComponentVariant(activeCategory, focusedDef.id)}
                      className="font-semibold underline shrink-0"
                    >
                      Add now
                    </button>
                  </div>
                )}
                <PropertyInspector
                  title={focusedDef.name}
                  subtitle={
                    focusedInstance
                      ? 'Active in project specification.'
                      : 'Select this variant to customize and include in prompts.'
                  }
                  schema={focusedDef.propsSchema}
                  values={focusedProps}
                  onChange={(key, value) => {
                    if (!focusedInstance) {
                      toggleComponentVariant(activeCategory, focusedDef.id);
                    }
                    updateComponentProp(activeCategory, focusedDef.id, key, value);
                  }}
                  onReset={
                    focusedInstance
                      ? () => resetComponentProps(activeCategory, focusedDef.id)
                      : undefined
                  }
                />
              </div>
            ) : (
              <PromptSpecPanel definition={focusedDef} />
            )
          ) : null}
        </div>
      </aside>
    </div>
  );
};
