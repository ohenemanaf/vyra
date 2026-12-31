import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Grid,
  LayoutGrid,
  Maximize2,
  Monitor,
  Palette,
  SlidersHorizontal,
  Smartphone,
  Tablet,
} from 'lucide-react';
import type { RadiusConfig, SpacingConfig, ViewportMode } from '@/types/schema';
import {
  LOCAL_FONT_OPTIONS,
  VISUAL_PERSONALITY_PRESETS,
} from '@/modules/design-identity/presets';
import {
  buildRadiusConfig,
  darkenHex,
  pickReadableForeground,
} from '@/modules/design-identity/tokens';
import { NAVIGATION_VARIANTS } from '@/modules/component-libraries/navigation/definitions';
import { getVariantsByCategory } from '@/modules/component-libraries/components/registry';
import {
  CombinedWebsitePreview,
  type PreviewRouteMode,
} from '@/modules/preview-engine/CombinedWebsitePreview';
import { resolveTasteBrief } from '@/modules/architecture-engine';
import { synthesizeVisualDirection } from '@/modules/visual-intelligence';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

const VIEWPORT_WIDTHS: Record<ViewportMode, number> = {
  desktop: 1200,
  tablet: 768,
  mobile: 390,
};

const QUICK_ACCENTS = ['#6557E8', '#1A1C1E', '#2F7A5D', '#0066CC', '#C33D4D', '#B45309'];

const ROUTE_MODES: Array<{ id: PreviewRouteMode; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'landing', label: 'Landing' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'auth', label: 'Auth' },
  { id: 'settings', label: 'Settings' },
];

export const LiveCompositionView: React.FC = () => {
  const project = useActiveProject();
  const applyPersonality = useStudioStore((s) => s.applyPersonality);
  const setColorMode = useStudioStore((s) => s.setColorMode);
  const updatePalette = useStudioStore((s) => s.updatePalette);
  const updateTypography = useStudioStore((s) => s.updateTypography);
  const updateRadius = useStudioStore((s) => s.updateRadius);
  const updateSpacing = useStudioStore((s) => s.updateSpacing);
  const selectNavigation = useStudioStore((s) => s.selectNavigation);
  const setPrimaryComponentVariant = useStudioStore((s) => s.setPrimaryComponentVariant);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);

  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [routeMode, setRouteMode] = useState<PreviewRouteMode>('landing');
  const [zoom, setZoom] = useState<75 | 100>(75);
  const [showGuides, setShowGuides] = useState(false);
  const [showHciLens, setShowHciLens] = useState(false);

  const heroVariants = useMemo(() => getVariantsByCategory('heroes'), []);
  const buttonVariants = useMemo(() => getVariantsByCategory('buttons'), []);
  const cardVariants = useMemo(() => getVariantsByCategory('cards'), []);
  const footerVariants = useMemo(() => getVariantsByCategory('footers'), []);

  const referenceSwatches = useMemo(() => {
    if (!project) return [];
    const taste = resolveTasteBrief(project);
    return synthesizeVisualDirection(taste.references).combinedPalette;
  }, [project]);

  if (!project) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#F9F9F8] px-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#EAEAE6] flex items-center justify-center mb-3">
          <SlidersHorizontal size={20} className="text-[#6557E8]" />
        </div>
        <h2 className="text-[16px] font-semibold text-[#1A1C1E]">No active project</h2>
        <p className="text-[13px] text-[#5A5E63] mt-1 max-w-sm">
          Create or select a project to compose your interface live.
        </p>
        <button
          type="button"
          onClick={() => setActiveSection('overview')}
          className="mt-4 h-9 px-4 rounded-full bg-[#1A1C1E] text-white text-[12.5px] font-medium"
        >
          Go to Overview
        </button>
      </div>
    );
  }

  const { designIdentity } = project;
  const targetWidth = VIEWPORT_WIDTHS[viewport];
  const scale = zoom / 100;

  const setAccent = (hex: string) => {
    const clean = hex.toUpperCase();
    updatePalette({
      accent: clean,
      accentHover: darkenHex(clean, 0.14).toUpperCase(),
      accentForeground: pickReadableForeground(clean),
    });
  };

  return (
    <div className="h-full w-full flex flex-col lg:flex-row overflow-hidden bg-[#F9F9F8]">
      {/* Left Composition Inspector Rail */}
      <aside className="w-full lg:w-[340px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#EAEAE6] flex flex-col overflow-y-auto studio-scrollbar">
        <div className="p-4 border-b border-[#EAEAE6]">
          <div className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6557E8]">
            <SlidersHorizontal size={11.5} />
            02 · Studio · Live Compose
          </div>
          <h1 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1A1C1E] mt-0.5">
            Live Composition Studio
          </h1>
          <p className="text-[11.5px] text-[#5A5E63] mt-0.5">
            Adjust tokens and core sections — the canvas reacts instantaneously.
          </p>
        </div>

        <div className="p-4 flex flex-col gap-5 flex-1">
          {/* 1. Personality & Color Mode */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                Personality &amp; Mode
              </span>
              <div className="inline-flex rounded-full border border-[#EAEAE6] bg-[#F9F9F8] p-0.5">
                {(['light', 'dark'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setColorMode(m)}
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium capitalize transition-colors ${
                      designIdentity.colorMode === m
                        ? 'bg-white text-[#1A1C1E] shadow-xs'
                        : 'text-[#5A5E63] hover:text-[#1A1C1E]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {VISUAL_PERSONALITY_PRESETS.map((preset) => {
                const active = designIdentity.personalityId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPersonality(preset.id)}
                    className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all ${
                      active
                        ? 'bg-[#F5F3FF] border-[#6557E8]/40 text-[#1A1C1E]'
                        : 'bg-[#F9F9F8] border-[#EAEAE6] text-[#5A5E63] hover:border-[#D4D4CE]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/15 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: preset.identity.palette.background }}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: preset.identity.palette.accent }}
                      />
                    </span>
                    <span className="text-[11px] font-medium truncate">{preset.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Brand Accent & Extracted Reference Swatches */}
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                Brand Accent
              </span>
              <span className="text-[10.5px] font-mono text-[#5A5E63]">
                {designIdentity.palette.accent}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_ACCENTS.map((hex) => {
                const active =
                  designIdentity.palette.accent.toUpperCase() === hex.toUpperCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAccent(hex)}
                    title={hex}
                    aria-label={`Set accent to ${hex}`}
                    className={`w-6.5 h-6.5 rounded-full border border-black/15 transition-transform ${
                      active ? 'ring-2 ring-[#6557E8] ring-offset-1 scale-105' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
              <label
                title="Custom accent color"
                className="w-6.5 h-6.5 rounded-full border border-dashed border-[#8B8F96] flex items-center justify-center cursor-pointer overflow-hidden bg-[#F9F9F8]"
              >
                <input
                  type="color"
                  value={designIdentity.palette.accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-8 h-8 cursor-pointer opacity-0 absolute"
                />
                <Palette size={12} className="text-[#5A5E63]" />
              </label>
            </div>

            {referenceSwatches.length > 0 && (
              <div className="pt-1.5">
                <div className="text-[10px] font-medium text-[#8B8F96] mb-1">
                  From Visual References
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {referenceSwatches.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setAccent(hex)}
                      title={`Apply reference swatch ${hex}`}
                      className="w-5.5 h-5.5 rounded-full border border-black/15 hover:scale-110 transition-transform"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 3. Typography */}
          <section className="flex flex-col gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
              Typography
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10.5px] font-medium text-[#5A5E63] mb-1">
                  Heading Font
                </label>
                <select
                  value={designIdentity.typography.headingFont}
                  onChange={(e) => updateTypography({ headingFont: e.target.value })}
                  className="w-full h-8 px-2 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[11.5px] text-[#1A1C1E]"
                >
                  {LOCAL_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10.5px] font-medium text-[#5A5E63] mb-1">
                  Body Font
                </label>
                <select
                  value={designIdentity.typography.bodyFont}
                  onChange={(e) => updateTypography({ bodyFont: e.target.value })}
                  className="w-full h-8 px-2 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[11.5px] text-[#1A1C1E]"
                >
                  {LOCAL_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[10.5px] text-[#5A5E63] mb-1">
                <span>Base Size</span>
                <span className="font-mono vp-tabular">{designIdentity.typography.baseSizePx}px</span>
              </div>
              <input
                type="range"
                min={13}
                max={18}
                step={1}
                value={designIdentity.typography.baseSizePx}
                onChange={(e) => updateTypography({ baseSizePx: Number(e.target.value) })}
                className="w-full accent-[#6557E8]"
              />
            </div>
          </section>

          {/* 4. Radius & Density */}
          <section className="flex flex-col gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
              Geometry &amp; Density
            </span>
            <div className="grid grid-cols-4 gap-1">
              {(['none', 'subtle', 'rounded', 'pill'] as RadiusConfig['preset'][]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateRadius(buildRadiusConfig(preset))}
                  className={`h-7.5 rounded-lg text-[10.5px] font-medium capitalize border transition-colors ${
                    designIdentity.radius.preset === preset
                      ? 'bg-[#1A1C1E] text-white border-[#1A1C1E]'
                      : 'bg-[#F9F9F8] text-[#5A5E63] border-[#EAEAE6] hover:text-[#1A1C1E]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(['compact', 'comfortable', 'spacious'] as SpacingConfig['density'][]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => updateSpacing({ density: d })}
                  className={`h-7.5 rounded-lg text-[10.5px] font-medium capitalize border transition-colors ${
                    designIdentity.spacing.density === d
                      ? 'bg-[#1A1C1E] text-white border-[#1A1C1E]'
                      : 'bg-[#F9F9F8] text-[#5A5E63] border-[#EAEAE6] hover:text-[#1A1C1E]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </section>

          {/* 5. Live Screen Composition Selectors */}
          <section className="flex flex-col gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
              Screen Composition
            </span>

            <div>
              <label className="block text-[10.5px] font-medium text-[#5A5E63] mb-1">
                Navigation
              </label>
              <select
                value={project.selectedNavigation?.variantId ?? ''}
                onChange={(e) => selectNavigation(e.target.value)}
                className="w-full h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E]"
              >
                {NAVIGATION_VARIANTS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10.5px] font-medium text-[#5A5E63] mb-1">
                Hero Section
              </label>
              <select
                value={project.selectedComponents.heroes[0]?.variantId ?? ''}
                onChange={(e) => setPrimaryComponentVariant('heroes', e.target.value)}
                className="w-full h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E]"
              >
                {heroVariants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10.5px] font-medium text-[#5A5E63] mb-1">
                Primary Button
              </label>
              <select
                value={project.selectedComponents.buttons[0]?.variantId ?? ''}
                onChange={(e) => setPrimaryComponentVariant('buttons', e.target.value)}
                className="w-full h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E]"
              >
                {buttonVariants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10.5px] font-medium text-[#5A5E63] mb-1">
                Card Style
              </label>
              <select
                value={project.selectedComponents.cards[0]?.variantId ?? ''}
                onChange={(e) => setPrimaryComponentVariant('cards', e.target.value)}
                className="w-full h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E]"
              >
                {cardVariants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10.5px] font-medium text-[#5A5E63] mb-1">
                Footer
              </label>
              <select
                value={project.selectedComponents.footers[0]?.variantId ?? ''}
                onChange={(e) => setPrimaryComponentVariant('footers', e.target.value)}
                className="w-full h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E]"
              >
                {footerVariants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          </section>
        </div>

        {/* Footer Quick Links */}
        <div className="p-3 border-t border-[#EAEAE6] grid grid-cols-2 gap-2 bg-[#F9F9F8]">
          <button
            type="button"
            onClick={() => setActiveSection('identity')}
            className="h-8 px-2.5 rounded-lg border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[11.5px] font-medium text-[#1A1C1E] inline-flex items-center justify-center gap-1"
          >
            <Palette size={12} />
            Tokens
            <ArrowUpRight size={11} className="text-[#8B8F96]" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('components')}
            className="h-8 px-2.5 rounded-lg border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[11.5px] font-medium text-[#1A1C1E] inline-flex items-center justify-center gap-1"
          >
            <LayoutGrid size={12} />
            All 102
            <ArrowUpRight size={11} className="text-[#8B8F96]" />
          </button>
        </div>
      </aside>

      {/* Right Live Interactive Canvas */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-[#F2F2EF]">
        <div className="h-12 shrink-0 px-4 bg-[#F9F9F8] border-b border-[#EAEAE6] flex items-center justify-between gap-2 overflow-x-auto">
          <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-white border border-[#EAEAE6] shrink-0">
            {ROUTE_MODES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRouteMode(r.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                  routeMode === r.id
                    ? 'bg-[#1A1C1E] text-white'
                    : 'text-[#5A5E63] hover:text-[#1A1C1E]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-white border border-[#EAEAE6]">
              {(
                [
                  { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
                  { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
                  { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' },
                ] as const
              ).map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  title={label}
                  onClick={() => setViewport(id)}
                  className={`w-7 h-6.5 rounded-full flex items-center justify-center transition-colors ${
                    viewport === id
                      ? 'bg-[#1A1C1E] text-white'
                      : 'text-[#5A5E63] hover:text-[#1A1C1E]'
                  }`}
                >
                  <Icon size={12.5} />
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-white border border-[#EAEAE6]">
              {([75, 100] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoom(z)}
                  className={`px-2 h-6.5 rounded-full text-[10.5px] font-mono vp-tabular ${
                    zoom === z ? 'bg-[#1A1C1E] text-white' : 'text-[#5A5E63] hover:text-[#1A1C1E]'
                  }`}
                >
                  {z}%
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowGuides((v) => !v)}
              title="Toggle layout guides"
              className={`h-7.5 px-2.5 rounded-full border text-[11px] font-medium inline-flex items-center gap-1 ${
                showGuides
                  ? 'bg-[#6557E8] text-white border-[#6557E8]'
                  : 'bg-white border-[#EAEAE6] text-[#5A5E63] hover:text-[#1A1C1E]'
              }`}
            >
              <Grid size={12} />
            </button>

            <button
              type="button"
              onClick={() => setShowHciLens((v) => !v)}
              title="Toggle HCI lens overlay"
              className={`h-7.5 px-2.5 rounded-full border text-[11px] font-medium inline-flex items-center gap-1 ${
                showHciLens
                  ? 'bg-[#2F7A5D] text-white border-[#2F7A5D]'
                  : 'bg-white border-[#EAEAE6] text-[#5A5E63] hover:text-[#1A1C1E]'
              }`}
            >
              <Activity size={12} />
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('preview')}
              className="h-7.5 px-3 rounded-full border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[11px] font-medium text-[#1A1C1E] inline-flex items-center gap-1"
            >
              <Maximize2 size={11.5} />
              Full Preview
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto studio-scrollbar p-6 flex justify-center items-start">
          <div
            style={{
              width: targetWidth * scale,
              minHeight: 400,
              flexShrink: 0,
            }}
          >
            <div
              className="rounded-xl border border-black/[0.1] shadow-md overflow-hidden bg-white origin-top-left"
              style={{
                width: targetWidth,
                transform: `scale(${scale})`,
              }}
            >
              <CombinedWebsitePreview
                project={project}
                viewport={viewport}
                routeMode={routeMode}
                showGuides={showGuides}
                showHciLens={showHciLens}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
