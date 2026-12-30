import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Eye,
  Monitor,
  Plus,
  Search,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  ComponentCategory,
  CompositionCategory,
  NonNavCategory,
  VisualCompositionPreset,
} from '@/types/schema';
import {
  ALL_VARIANTS,
  COMPONENT_CATEGORIES,
} from '@/modules/component-libraries/components/registry';
import { ComponentRenderer } from '@/modules/component-libraries/components/renderers/ComponentRenderer';
import { getShortFontName } from '@/modules/design-identity/tokens';
import { PreviewFrame } from '@/modules/preview-engine/PreviewFrame';
import { CombinedWebsitePreview } from '@/modules/preview-engine/CombinedWebsitePreview';
import {
  buildProjectPreviewFromComposition,
  VISUAL_COMPOSITIONS,
} from './compositions';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

const COMP_CATEGORIES: Array<'All' | CompositionCategory> = [
  'All',
  'SaaS',
  'Editorial',
  'Developer',
  'Organic',
  'Brutalist',
  'Workspace',
];

const PATTERN_TAGS = ['minimal', 'editorial', 'enterprise', 'bento', 'keyboard', 'conversion', 'tonal'];

export const ExploreStudioView: React.FC = () => {
  const activeProject = useActiveProject();
  const applyComposition = useStudioStore((s) => s.applyComposition);
  const selectNavigation = useStudioStore((s) => s.selectNavigation);
  const toggleComponentVariant = useStudioStore((s) => s.toggleComponentVariant);
  const focusVariantInStudio = useStudioStore((s) => s.focusVariantInStudio);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);

  const [mode, setMode] = useState<'compositions' | 'patterns'>('compositions');
  const [compCategory, setCompCategory] = useState<'All' | CompositionCategory>('All');
  const [compViewport, setCompViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [inspectingComp, setInspectingComp] = useState<VisualCompositionPreset | null>(null);

  const [patternQuery, setPatternQuery] = useState('');
  const [patternCategory, setPatternCategory] = useState<'all' | ComponentCategory>('all');
  const [patternTag, setPatternTag] = useState<string | null>(null);

  const builtPreviews = useMemo(() => {
    return VISUAL_COMPOSITIONS.map((comp) => ({
      comp,
      project: buildProjectPreviewFromComposition(comp),
    }));
  }, []);

  const filteredComps = useMemo(() => {
    if (compCategory === 'All') return builtPreviews;
    return builtPreviews.filter((entry) => entry.comp.category === compCategory);
  }, [builtPreviews, compCategory]);

  const filteredPatterns = useMemo(() => {
    const q = patternQuery.trim().toLowerCase();
    return ALL_VARIANTS.filter((variant) => {
      if (patternCategory !== 'all' && variant.category !== patternCategory) return false;
      if (patternTag && !(variant.promptSpec.tags ?? []).includes(patternTag)) return false;
      if (!q) return true;
      return (
        variant.name.toLowerCase().includes(q) ||
        variant.description.toLowerCase().includes(q) ||
        variant.category.toLowerCase().includes(q) ||
        variant.bestFor.some((b) => b.toLowerCase().includes(q)) ||
        (variant.promptSpec.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [patternCategory, patternQuery, patternTag]);

  const isVariantSelected = (category: ComponentCategory, id: string): boolean => {
    if (!activeProject) return false;
    if (category === 'navigation') return activeProject.selectedNavigation?.variantId === id;
    return (activeProject.selectedComponents[category as NonNavCategory] ?? []).some(
      (i) => i.variantId === id,
    );
  };

  const inspectingProject = inspectingComp
    ? builtPreviews.find((b) => b.comp.id === inspectingComp.id)?.project ?? null
    : null;

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header Band */}
      <div className="px-6 pt-5 pb-3.5 border-b border-black/[0.07] bg-white/80 shrink-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[#171923]">
              Explore Gallery
            </h1>
            <p className="text-[12.5px] text-[#515466] mt-0.5">
              Discover complete visual directions or browse all {ALL_VARIANTS.length} patterns rendered live in your active design tokens.
            </p>
          </div>

          <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[12px]">
            <button
              type="button"
              onClick={() => setMode('compositions')}
              className={`px-3 py-1 rounded-md transition-all ${
                mode === 'compositions'
                  ? 'bg-white text-[#171923] font-medium shadow-xs'
                  : 'text-[#515466]'
              }`}
            >
              Compositions ({VISUAL_COMPOSITIONS.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('patterns')}
              className={`px-3 py-1 rounded-md transition-all ${
                mode === 'patterns'
                  ? 'bg-white text-[#171923] font-medium shadow-xs'
                  : 'text-[#515466]'
              }`}
            >
              All Patterns ({ALL_VARIANTS.length})
            </button>
          </div>
        </div>

        {/* Mode-specific filter row */}
        {mode === 'compositions' ? (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {COMP_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCompCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                    compCategory === cat
                      ? 'bg-[#171923] text-white'
                      : 'bg-black/[0.045] text-[#515466] hover:bg-black/[0.08]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
              <button
                type="button"
                onClick={() => setCompViewport('desktop')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md ${
                  compViewport === 'desktop'
                    ? 'bg-white text-[#171923] font-medium shadow-xs'
                    : 'text-[#515466]'
                }`}
              >
                <Monitor size={12} /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setCompViewport('mobile')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md ${
                  compViewport === 'mobile'
                    ? 'bg-white text-[#171923] font-medium shadow-xs'
                    : 'text-[#515466]'
                }`}
              >
                <Smartphone size={12} /> Mobile
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3.5 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[220px] max-w-[340px]">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#818597]" />
                <input
                  value={patternQuery}
                  onChange={(e) => setPatternQuery(e.target.value)}
                  placeholder="Search navigation, heroes, tables, modals…"
                  className="w-full h-8 pl-8 pr-3 text-[12px] bg-[#F7F8FC] border border-black/[0.08] rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#6557E8]/25"
                />
              </div>

              <select
                value={patternCategory}
                onChange={(e) => setPatternCategory(e.target.value as 'all' | ComponentCategory)}
                className="h-8 px-2.5 text-[12px] bg-[#F7F8FC] border border-black/[0.08] rounded-lg text-[#171923]"
              >
                <option value="all">All Categories ({COMPONENT_CATEGORIES.length + 1})</option>
                <option value="navigation">Navigation</option>
                {COMPONENT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>

              {(patternQuery || patternCategory !== 'all' || patternTag) && (
                <button
                  type="button"
                  onClick={() => {
                    setPatternQuery('');
                    setPatternCategory('all');
                    setPatternTag(null);
                  }}
                  className="text-[11.5px] font-medium text-[#6557E8] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#818597] mr-1 shrink-0">
                Style:
              </span>
              {PATTERN_TAGS.map((tag) => {
                const active = patternTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setPatternTag(active ? null : tag)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] capitalize transition-colors shrink-0 ${
                      active
                        ? 'bg-[#6557E8] text-white font-medium'
                        : 'bg-black/[0.04] text-[#515466] hover:bg-black/[0.08]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Gallery Canvas */}
      <div className="flex-1 overflow-y-auto studio-scrollbar p-6">
        {mode === 'compositions' ? (
          <div className="max-w-[1260px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-5 pb-6">
            {filteredComps.map(({ comp, project }) => {
              const { palette, typography } = project.designIdentity;
              const headingFont = getShortFontName(typography.headingFont);
              const bodyFont = getShortFontName(typography.bodyFont);
              const isMobileView = compViewport === 'mobile';

              return (
                <div
                  key={comp.id}
                  className="group rounded-2xl bg-white border border-black/[0.08] hover:border-black/[0.16] hover:shadow-md transition-all overflow-hidden flex flex-col"
                >
                  {/* Live Miniature Website Stage */}
                  <div
                    onClick={() => setInspectingComp(comp)}
                    className="relative h-[270px] bg-[#ECECF0] border-b border-black/[0.06] overflow-hidden cursor-pointer flex justify-center pt-3 px-3"
                  >
                    <div
                      className="rounded-t-xl overflow-hidden border border-black/[0.1] shadow-sm bg-white pointer-events-none"
                      style={{
                        width: isMobileView ? 390 : 960,
                        height: 680,
                        transform: isMobileView ? 'scale(0.56)' : 'scale(0.52)',
                        transformOrigin: 'top center',
                        flexShrink: 0,
                      }}
                    >
                      <CombinedWebsitePreview
                        project={project}
                        viewport={isMobileView ? 'mobile' : 'desktop'}
                      />
                    </div>

                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 bg-black/[0.08] flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#171923] text-[12px] font-medium shadow-md border border-black/[0.08]">
                        <Eye size={13} /> Inspect Full Composition
                      </span>
                    </div>
                  </div>

                  {/* Card Metadata & Actions */}
                  <div className="p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="text-[14.5px] font-semibold text-[#171923] tracking-[-0.015em] truncate">
                            {comp.name}
                          </h2>
                          <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#F7F8FC] text-[#515466] shrink-0">
                            {comp.category}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#515466] mt-0.5">{comp.tagline}</p>
                      </div>

                      <div className="flex -space-x-1 shrink-0 pt-0.5">
                        {[palette.background, palette.surfaceSubtle, palette.accent, palette.textPrimary].map(
                          (hex, i) => (
                            <span
                              key={i}
                              className="w-4 h-4 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ),
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#818597] vp-tabular">
                      <span>
                        {headingFont === bodyFont ? headingFont : `${headingFont} + ${bodyFont}`}
                      </span>
                      <span>
                        {comp.componentSelections.length + 1} modules · {project.designIdentity.colorMode}
                      </span>
                    </div>

                    <div className="pt-2.5 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setInspectingComp(comp)}
                        className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F7F8FC] text-[11.5px] font-medium text-[#171923]"
                      >
                        <Eye size={12.5} /> Inspect
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!activeProject}
                          onClick={() => applyComposition(comp.id, 'identity-only')}
                          className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FC] hover:bg-black/[0.09] text-[11.5px] font-medium text-[#171923] disabled:opacity-45"
                        >
                          <Sparkles size={12} /> Use Style
                        </button>
                        <button
                          type="button"
                          disabled={!activeProject}
                          onClick={() => {
                            applyComposition(comp.id, 'full');
                            setActiveSection('preview');
                          }}
                          className="h-8 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-[11.5px] font-medium text-white disabled:opacity-45"
                        >
                          Load System <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="max-w-[1260px] mx-auto pb-6">
            <div className="text-[11.5px] text-[#818597] mb-3 vp-tabular">
              Showing {filteredPatterns.length} of {ALL_VARIANTS.length} patterns rendered with{' '}
              <span className="font-medium text-[#171923]">
                {activeProject?.designIdentity.personalityName ?? 'default'}
              </span>{' '}
              tokens.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredPatterns.map((variant) => {
                const selected = isVariantSelected(variant.category, variant.id);
                const isNav = variant.category === 'navigation';

                return (
                  <div
                    key={variant.id}
                    className={`rounded-2xl bg-white border overflow-hidden flex flex-col transition-all ${
                      selected
                        ? 'border-[#6557E8]/60 ring-1 ring-[#6557E8]/15'
                        : 'border-black/[0.08] hover:border-black/[0.16]'
                    }`}
                  >
                    <div className="bg-[#F2F2F5] border-b border-black/[0.06] p-3.5 min-h-[132px] flex items-center justify-center overflow-hidden">
                      {activeProject && (
                        <PreviewFrame
                          identity={activeProject.designIdentity}
                          className={`rounded-xl border overflow-hidden ${
                            variant.category === 'buttons' ||
                            variant.category === 'badges' ||
                            variant.category === 'icons'
                              ? 'p-4 flex items-center justify-center min-w-[180px]'
                              : 'w-full'
                          } ${
                            variant.category === 'cards' ||
                            variant.category === 'forms' ||
                            variant.category === 'modals' ||
                            variant.category === 'notifications' ||
                            variant.category === 'auth' ||
                            variant.category === 'content' ||
                            variant.category === 'states'
                              ? 'p-3 flex items-center justify-center'
                              : ''
                          }`}
                          style={{ borderColor: 'var(--vp-border)' }}
                        >
                          <ComponentRenderer
                            category={variant.category}
                            variantId={variant.id}
                            props={variant.defaultProps}
                            compact
                          />
                        </PreviewFrame>
                      )}
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold text-[#171923] truncate">
                              {variant.name}
                            </div>
                            <div className="text-[10.5px] uppercase tracking-[0.05em] text-[#818597] mt-0.5">
                              {variant.category}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!activeProject}
                            onClick={() => {
                              if (isNav) {
                                selectNavigation(variant.id);
                              } else {
                                toggleComponentVariant(variant.category as NonNavCategory, variant.id);
                              }
                            }}
                            className={`h-7 px-2.5 inline-flex items-center gap-1 rounded-lg text-[11px] font-medium shrink-0 transition-colors ${
                              selected
                                ? 'bg-[#6557E8] text-white'
                                : 'bg-[#F7F8FC] text-[#171923] hover:bg-black/[0.09]'
                            }`}
                          >
                            {selected ? (
                              <>
                                <Check size={11} /> Selected
                              </>
                            ) : (
                              <>
                                <Plus size={11} /> Add
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-[11.5px] text-[#515466] mt-1.5 line-clamp-2 leading-relaxed">
                          {variant.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-black/[0.05]">
                        <div className="flex flex-wrap gap-1">
                          {(variant.promptSpec.tags ?? []).slice(0, 2).map((t) => (
                            <span
                              key={t}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-[#F7F8FC] text-[#515466]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => focusVariantInStudio(variant.category, variant.id)}
                          className="text-[11px] font-medium text-[#6557E8] hover:underline inline-flex items-center gap-0.5 shrink-0"
                        >
                          Customize <ArrowRight size={11} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Live Full Composition Inspector Modal */}
      {inspectingComp && inspectingProject && (
        <div
          onClick={() => setInspectingComp(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[3px] p-4 sm:p-8 flex items-center justify-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-[1120px] h-[88vh] bg-[#E8E8ED] rounded-2xl border border-black/[0.15] shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-5 py-3 bg-white border-b border-black/[0.08] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div>
                <div className="text-[14px] font-semibold text-[#171923]">{inspectingComp.name}</div>
                <div className="text-[11.5px] text-[#818597]">{inspectingComp.tagline}</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => setCompViewport('desktop')}
                    className={`px-2.5 py-1 rounded-md ${
                      compViewport === 'desktop' ? 'bg-white font-medium shadow-xs' : 'text-[#515466]'
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompViewport('mobile')}
                    className={`px-2.5 py-1 rounded-md ${
                      compViewport === 'mobile' ? 'bg-white font-medium shadow-xs' : 'text-[#515466]'
                    }`}
                  >
                    Mobile
                  </button>
                </div>
                {activeProject && (
                  <button
                    type="button"
                    onClick={() => {
                      applyComposition(inspectingComp.id, 'full');
                      setInspectingComp(null);
                      setActiveSection('preview');
                    }}
                    className="h-8 px-3.5 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12px] font-medium"
                  >
                    Load into Studio
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInspectingComp(null)}
                  aria-label="Close inspector"
                  className="w-8 h-8 rounded-lg hover:bg-black/[0.06] flex items-center justify-center text-[#515466]"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto studio-scrollbar p-6 flex justify-center">
              <div
                style={{
                  width: compViewport === 'mobile' ? 390 : '100%',
                  maxWidth: 1040,
                  borderRadius: compViewport === 'mobile' ? 28 : 14,
                  overflow: 'hidden',
                  border: '1px solid rgba(0,0,0,0.12)',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.14)',
                  background: inspectingProject.designIdentity.palette.background,
                  alignSelf: 'flex-start',
                }}
              >
                <CombinedWebsitePreview
                  project={inspectingProject}
                  viewport={compViewport}
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
