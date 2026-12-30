import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import {
  LOCAL_FONT_OPTIONS,
  LOCAL_MONO_FONT_OPTIONS,
  PALETTE_PRESETS,
  VISUAL_PERSONALITY_PRESETS,
} from '@/modules/design-identity/presets';
import {
  buildRadiusConfig,
  buildShadowConfig,
  computeSpacingScale,
  computeTypeScale,
  darkenHex,
  getContrastRatio,
  getWcagRating,
  pickReadableForeground,
} from '@/modules/design-identity/tokens';
import { PreviewFrame } from '@/modules/preview-engine/PreviewFrame';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { ColorPaletteTokens } from '@/types/schema';
import { ConfirmDialog } from './ConfirmDialog';

type IdentityTab = 'personality' | 'colors' | 'typography' | 'spacing' | 'layout';

const COLOR_FIELDS: Array<{ key: keyof ColorPaletteTokens; label: string }> = [
  { key: 'background', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'surfaceSubtle', label: 'Surface Subtle' },
  { key: 'border', label: 'Border' },
  { key: 'borderStrong', label: 'Border Strong' },
  { key: 'textPrimary', label: 'Text Primary' },
  { key: 'textSecondary', label: 'Text Secondary' },
  { key: 'textMuted', label: 'Text Muted' },
  { key: 'accent', label: 'Accent' },
  { key: 'accentForeground', label: 'Accent Text' },
  { key: 'success', label: 'Success' },
  { key: 'warning', label: 'Warning' },
  { key: 'danger', label: 'Danger' },
  { key: 'info', label: 'Info' },
];

export const DesignIdentityView: React.FC = () => {
  const project = useActiveProject();
  const customPalettes = useStudioStore((s) => s.customPalettes);
  const applyPersonality = useStudioStore((s) => s.applyPersonality);
  const updatePalette = useStudioStore((s) => s.updatePalette);
  const setFullPalette = useStudioStore((s) => s.setFullPalette);
  const setColorMode = useStudioStore((s) => s.setColorMode);
  const updateTypography = useStudioStore((s) => s.updateTypography);
  const updateSpacing = useStudioStore((s) => s.updateSpacing);
  const updateRadius = useStudioStore((s) => s.updateRadius);
  const updateShadow = useStudioStore((s) => s.updateShadow);
  const updateLayout = useStudioStore((s) => s.updateLayout);
  const updateProjectDetails = useStudioStore((s) => s.updateProjectDetails);
  const saveCustomPalette = useStudioStore((s) => s.saveCustomPalette);
  const applyCustomPalette = useStudioStore((s) => s.applyCustomPalette);
  const deleteCustomPalette = useStudioStore((s) => s.deleteCustomPalette);

  const [tab, setTab] = useState<IdentityTab>('personality');
  const [newPalName, setNewPalName] = useState('');
  const [pendingDeletePalette, setPendingDeletePalette] = useState<{
    id: string;
    name: string;
  } | null>(null);

  if (!project) return null;

  const { designIdentity: id } = project;
  const bodyContrast = getContrastRatio(id.palette.textPrimary, id.palette.background);
  const accentContrast = getContrastRatio(id.palette.accentForeground, id.palette.accent);
  const typeScale = computeTypeScale(id.typography);
  const spaceScale = computeSpacingScale(id.spacing);

  const handleSavePalette = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPalName.trim()) return;
    await saveCustomPalette(newPalName, `${id.colorMode} palette`);
    setNewPalName('');
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* Left Configuration Pane */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="px-6 pt-5 pb-3 border-b border-black/[0.07] bg-white/70 shrink-0">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div>
              <h1 className="text-[19px] font-semibold tracking-[-0.02em] text-[#171923]">
                Design Identity
              </h1>
              <p className="text-[12px] text-[#818597]">
                Every change propagates immediately to previews and compiled prompt tokens.
              </p>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setColorMode(m)}
                  className={`px-3 py-1 rounded-md capitalize transition-all ${
                    id.colorMode === m
                      ? 'bg-white text-[#171923] font-medium shadow-xs'
                      : 'text-[#515466]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                ['personality', 'Personalities & Context'],
                ['colors', 'Colors & Palettes'],
                ['typography', 'Typography'],
                ['spacing', 'Spacing & Radius'],
                ['layout', 'Shadows & Layout'],
              ] as Array<[IdentityTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-3 py-1.5 rounded-lg text-[12px] whitespace-nowrap transition-colors ${
                  tab === key
                    ? 'bg-[#171923] text-white font-medium'
                    : 'text-[#515466] hover:bg-black/[0.05]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto studio-scrollbar p-6">
          {tab === 'personality' && (
            <div className="max-w-[740px] flex flex-col gap-6">
              <div>
                <h2 className="text-[13px] font-semibold text-[#171923] mb-2.5">
                  Visual Personalities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {VISUAL_PERSONALITY_PRESETS.map((preset) => {
                    const active = id.personalityId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPersonality(preset.id)}
                        className={`text-left p-4 rounded-2xl bg-white border transition-all ${
                          active
                            ? 'border-[#6557E8] ring-1 ring-[#6557E8]/20 shadow-xs'
                            : 'border-black/[0.08] hover:border-black/[0.16]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-semibold text-[#171923]">
                            {preset.name}
                          </span>
                          {active && (
                            <span className="w-5 h-5 rounded-full bg-[#6557E8] text-white flex items-center justify-center">
                              <Check size={11} />
                            </span>
                          )}
                        </div>
                        <div className="text-[11.5px] text-[#6557E8] font-medium mt-0.5">
                          {preset.tagline}
                        </div>
                        <p className="text-[11.5px] text-[#818597] mt-1.5 leading-relaxed">
                          {preset.description}
                        </p>
                        <div className="flex h-2 rounded-full overflow-hidden mt-3 border border-black/[0.06]">
                          {[
                            preset.identity.palette.background,
                            preset.identity.palette.surfaceSubtle,
                            preset.identity.palette.border,
                            preset.identity.palette.accent,
                            preset.identity.palette.textPrimary,
                          ].map((hex, i) => (
                            <span key={i} className="flex-1" style={{ backgroundColor: hex }} />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Project Context Metadata */}
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3">
                <h2 className="text-[13px] font-semibold text-[#171923]">
                  Project Context Metadata
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#515466] mb-1">
                      Project Name
                    </label>
                    <input
                      value={project.name}
                      onChange={(e) => updateProjectDetails({ name: e.target.value })}
                      className="w-full h-8 px-2.5 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#515466] mb-1">
                      Target Stack
                    </label>
                    <input
                      value={project.metadata.targetStack}
                      onChange={(e) =>
                        updateProjectDetails({ metadata: { targetStack: e.target.value } })
                      }
                      className="w-full h-8 px-2.5 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#515466] mb-1">
                    Overview Description
                  </label>
                  <textarea
                    rows={2}
                    value={project.description}
                    onChange={(e) => updateProjectDetails({ description: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#515466] mb-1">
                      Domain
                    </label>
                    <input
                      value={project.metadata.domain}
                      onChange={(e) =>
                        updateProjectDetails({ metadata: { domain: e.target.value } })
                      }
                      className="w-full h-8 px-2.5 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#515466] mb-1">
                      Audience
                    </label>
                    <input
                      value={project.metadata.audience}
                      onChange={(e) =>
                        updateProjectDetails({ metadata: { audience: e.target.value } })
                      }
                      className="w-full h-8 px-2.5 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'colors' && (
            <div className="max-w-[740px] flex flex-col gap-6">
              {/* Contrast Badges */}
              <div className="flex flex-wrap gap-2.5">
                {[
                  { label: 'Body Contrast', ratio: bodyContrast },
                  { label: 'Accent Button Contrast', ratio: accentContrast },
                ].map((c) => {
                  const rating = getWcagRating(c.ratio);
                  const ok = c.ratio >= 4.5;
                  return (
                    <div
                      key={c.label}
                      className={`px-3 py-1.5 rounded-xl border text-[11.5px] flex items-center gap-2 ${
                        ok
                          ? 'bg-emerald-500/[0.07] border-emerald-600/20 text-emerald-800'
                          : 'bg-red-500/[0.08] border-red-600/20 text-red-800'
                      }`}
                    >
                      <span className="font-medium">{c.label}:</span>
                      <span className="font-mono vp-tabular font-semibold">
                        {c.ratio}:1 ({rating})
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Curated Palettes */}
              <div>
                <h2 className="text-[13px] font-semibold text-[#171923] mb-2">
                  Curated Palettes
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PALETTE_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setFullPalette(p.tokens, p.colorMode)}
                      className="text-left p-2.5 rounded-xl bg-white border border-black/[0.08] hover:border-[#6557E8] transition-colors"
                    >
                      <div className="flex h-4 rounded-md overflow-hidden border border-black/[0.08] mb-1.5">
                        {[p.tokens.background, p.tokens.surfaceSubtle, p.tokens.accent, p.tokens.textPrimary].map(
                          (h, i) => (
                            <span key={i} className="flex-1" style={{ backgroundColor: h }} />
                          ),
                        )}
                      </div>
                      <div className="text-[12px] font-medium text-[#171923]">{p.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Semantic Token Editors */}
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4">
                <h2 className="text-[13px] font-semibold text-[#171923] mb-3">
                  Semantic Design Tokens
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {COLOR_FIELDS.map(({ key, label }) => (
                    <div key={key} className="flex flex-col gap-1">
                      <span className="text-[11px] text-[#515466] font-medium">{label}</span>
                      <div className="flex items-center gap-1.5 p-1 rounded-lg border border-black/[0.09] bg-[#F7F8FC]">
                        <input
                          type="color"
                          value={id.palette[key]}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (key === 'accent') {
                              updatePalette({
                                accent: val,
                                accentHover: darkenHex(val, 0.14),
                                accentForeground: pickReadableForeground(val),
                              });
                            } else {
                              updatePalette({ [key]: val });
                            }
                          }}
                          className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={id.palette[key]}
                          onChange={(e) => updatePalette({ [key]: e.target.value })}
                          className="w-full min-w-0 font-mono text-[11px] text-[#171923] bg-transparent focus:outline-none uppercase"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Saved Palettes */}
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3">
                <h2 className="text-[13px] font-semibold text-[#171923]">
                  Saved Custom Palettes (IndexedDB)
                </h2>
                <form onSubmit={handleSavePalette} className="flex gap-2">
                  <input
                    value={newPalName}
                    onChange={(e) => setNewPalName(e.target.value)}
                    placeholder="Save current palette as…"
                    className="flex-1 h-8 px-2.5 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                  />
                  <button
                    type="submit"
                    className="h-8 px-3 inline-flex items-center gap-1 rounded-lg bg-[#6557E8] text-white text-[12px] font-medium"
                  >
                    <Plus size={12} /> Save
                  </button>
                </form>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {customPalettes.map((pal) => (
                    <div
                      key={pal.id}
                      className="p-2.5 rounded-xl bg-[#FAFAFC] border border-black/[0.06] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex -space-x-1 shrink-0">
                          {[pal.tokens.background, pal.tokens.accent, pal.tokens.textPrimary].map((h, i) => (
                            <span
                              key={i}
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: h }}
                            />
                          ))}
                        </div>
                        <span className="text-[12px] font-medium text-[#171923] truncate">
                          {pal.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => applyCustomPalette(pal.id)}
                          className="h-6 px-2 rounded-md bg-white border border-black/[0.1] text-[10.5px] font-medium"
                        >
                          Use
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDeletePalette({ id: pal.id, name: pal.name })
                          }
                          aria-label={`Delete palette ${pal.name}`}
                          className="w-6 h-6 rounded-md hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#818597]"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'typography' && (
            <div className="max-w-[740px] flex flex-col gap-5">
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#515466] mb-1">
                    Heading Font (Local)
                  </label>
                  <select
                    value={id.typography.headingFont}
                    onChange={(e) => updateTypography({ headingFont: e.target.value })}
                    className="w-full h-8 px-2 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                  >
                    {LOCAL_FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.stack}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#515466] mb-1">
                    Body Font (Local)
                  </label>
                  <select
                    value={id.typography.bodyFont}
                    onChange={(e) => updateTypography({ bodyFont: e.target.value })}
                    className="w-full h-8 px-2 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                  >
                    {LOCAL_FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.stack}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#515466] mb-1">
                    Mono Font (Local)
                  </label>
                  <select
                    value={id.typography.monoFont}
                    onChange={(e) => updateTypography({ monoFont: e.target.value })}
                    className="w-full h-8 px-2 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                  >
                    {LOCAL_MONO_FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.stack}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-[11.5px] mb-1">
                    <span className="text-[#515466] font-medium">Base Size</span>
                    <span className="font-mono vp-tabular">{id.typography.baseSizePx}px</span>
                  </div>
                  <input
                    type="range"
                    min={13}
                    max={18}
                    step={0.5}
                    value={id.typography.baseSizePx}
                    onChange={(e) => updateTypography({ baseSizePx: Number(e.target.value) })}
                    className="studio-range w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11.5px] mb-1">
                    <span className="text-[#515466] font-medium">Scale Ratio</span>
                    <span className="font-mono vp-tabular">{id.typography.scaleRatio}</span>
                  </div>
                  <select
                    value={id.typography.scaleRatio}
                    onChange={(e) => updateTypography({ scaleRatio: Number(e.target.value) })}
                    className="w-full h-8 px-2 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                  >
                    <option value={1.125}>1.125 — Major Second</option>
                    <option value={1.2}>1.200 — Minor Third</option>
                    <option value={1.25}>1.250 — Major Third</option>
                    <option value={1.333}>1.333 — Perfect Fourth</option>
                  </select>
                </div>
                <div>
                  <div className="flex justify-between text-[11.5px] mb-1">
                    <span className="text-[#515466] font-medium">Heading Weight</span>
                    <span className="font-mono vp-tabular">{id.typography.headingWeight}</span>
                  </div>
                  <input
                    type="range"
                    min={400}
                    max={700}
                    step={100}
                    value={id.typography.headingWeight}
                    onChange={(e) =>
                      updateTypography({
                        headingWeight: Number(e.target.value) as 400 | 500 | 600 | 700,
                      })
                    }
                    className="studio-range w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11.5px] mb-1">
                    <span className="text-[#515466] font-medium">Body Line Height</span>
                    <span className="font-mono vp-tabular">{id.typography.bodyLineHeight}</span>
                  </div>
                  <input
                    type="range"
                    min={1.35}
                    max={1.85}
                    step={0.05}
                    value={id.typography.bodyLineHeight}
                    onChange={(e) => updateTypography({ bodyLineHeight: Number(e.target.value) })}
                    className="studio-range w-full"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.08] p-4">
                <h2 className="text-[13px] font-semibold text-[#171923] mb-3">
                  Computed Type Scale
                </h2>
                <div className="divide-y divide-black/[0.06]">
                  {typeScale.map((step) => (
                    <div key={step.token} className="py-2 flex items-baseline justify-between gap-4 overflow-hidden">
                      <span className="text-[10.5px] font-mono text-[#818597] w-20 shrink-0">
                        {step.token}
                      </span>
                      <span
                        className="flex-1 truncate text-[#171923]"
                        style={{
                          fontFamily:
                            step.token.startsWith('h') || step.token === 'display'
                              ? id.typography.headingFont
                              : id.typography.bodyFont,
                          fontSize: Math.min(34, step.px),
                          fontWeight:
                            step.token.startsWith('h') || step.token === 'display'
                              ? id.typography.headingWeight
                              : id.typography.bodyWeight,
                        }}
                      >
                        Visual clarity at scale
                      </span>
                      <span className="text-[11px] font-mono text-[#515466] vp-tabular shrink-0">
                        {step.px}px / {step.rem}rem
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'spacing' && (
            <div className="max-w-[740px] flex flex-col gap-5">
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-4">
                <h2 className="text-[13px] font-semibold text-[#171923]">Spacing Scale</h2>
                <div>
                  <span className="block text-[11.5px] font-medium text-[#515466] mb-1.5">Density</span>
                  <div className="grid grid-cols-3 p-0.5 rounded-lg bg-black/[0.05]">
                    {(['compact', 'comfortable', 'spacious'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => updateSpacing({ density: d })}
                        className={`py-1.5 text-[12px] capitalize rounded-md transition-all ${
                          id.spacing.density === d
                            ? 'bg-white text-[#171923] font-medium shadow-xs'
                            : 'text-[#515466]'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-[11.5px] mb-1">
                      <span className="text-[#515466]">Section Gap</span>
                      <span className="font-mono vp-tabular">{id.spacing.sectionGapPx}px</span>
                    </div>
                    <input
                      type="range"
                      min={32}
                      max={112}
                      step={4}
                      value={id.spacing.sectionGapPx}
                      onChange={(e) => updateSpacing({ sectionGapPx: Number(e.target.value) })}
                      className="studio-range w-full"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11.5px] mb-1">
                      <span className="text-[#515466]">Container Max Width</span>
                      <span className="font-mono vp-tabular">{id.spacing.containerMaxWidthPx}px</span>
                    </div>
                    <input
                      type="range"
                      min={960}
                      max={1440}
                      step={20}
                      value={id.spacing.containerMaxWidthPx}
                      onChange={(e) => updateSpacing({ containerMaxWidthPx: Number(e.target.value) })}
                      className="studio-range w-full"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2 border-t border-black/[0.06]">
                  {spaceScale.map((s) => (
                    <div key={s.token} className="flex flex-col items-center gap-1">
                      <div
                        className="h-3 rounded-xs bg-[#6557E8]/70"
                        style={{ width: Math.min(84, s.px) }}
                      />
                      <span className="text-[10px] font-mono text-[#515466]">
                        {s.token} · {s.px}px
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-4">
                <h2 className="text-[13px] font-semibold text-[#171923]">Border Radius System</h2>
                <div className="grid grid-cols-4 p-0.5 rounded-lg bg-black/[0.05]">
                  {(['none', 'subtle', 'rounded', 'pill'] as const).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateRadius(buildRadiusConfig(preset))}
                      className={`py-1.5 text-[12px] capitalize rounded-md transition-all ${
                        id.radius.preset === preset
                          ? 'bg-white text-[#171923] font-medium shadow-xs'
                          : 'text-[#515466]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['button', 'card', 'input', 'badge'] as const).map((k) => (
                    <div key={k}>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="capitalize text-[#515466]">{k}</span>
                        <span className="font-mono vp-tabular">{id.radius[k]}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={28}
                        step={1}
                        value={Math.min(28, id.radius[k])}
                        onChange={(e) => updateRadius({ ...id.radius, [k]: Number(e.target.value) })}
                        className="studio-range w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'layout' && (
            <div className="max-w-[740px] flex flex-col gap-5">
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-4">
                <h2 className="text-[13px] font-semibold text-[#171923]">Shadow System</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(['flat', 'subtle', 'layered', 'crisp-offset'] as const).map((style) => {
                    const active = id.shadow.style === style;
                    const cfg = buildShadowConfig(style, id.colorMode);
                    return (
                      <button
                        key={style}
                        type="button"
                        onClick={() => updateShadow(cfg)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          active
                            ? 'border-[#6557E8] bg-[#6557E8]/[0.05]'
                            : 'border-black/[0.08] bg-white hover:border-black/[0.16]'
                        }`}
                      >
                        <div
                          className="h-9 rounded-lg bg-white border border-black/[0.08] mb-2"
                          style={{ boxShadow: style === 'crisp-offset' ? '3px 3px 0px #171923' : buildShadowConfig(style, 'light').md }}
                        />
                        <div className="text-[12px] font-medium capitalize text-[#171923]">
                          {style.replace('-', ' ')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-4">
                <h2 className="text-[13px] font-semibold text-[#171923]">Layout Architecture</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[11.5px] font-medium text-[#515466] mb-1.5">Page Width</span>
                    <select
                      value={id.layout.pageWidth}
                      onChange={(e) =>
                        updateLayout({
                          pageWidth: e.target.value as 'contained' | 'fluid' | 'narrow-editorial',
                        })
                      }
                      className="w-full h-8 px-2 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                    >
                      <option value="contained">Contained</option>
                      <option value="fluid">Fluid Full-Width</option>
                      <option value="narrow-editorial">Narrow Editorial</option>
                    </select>
                  </div>
                  <div>
                    <span className="block text-[11.5px] font-medium text-[#515466] mb-1.5">Surface Strategy</span>
                    <select
                      value={id.layout.surfaceStrategy}
                      onChange={(e) =>
                        updateLayout({
                          surfaceStrategy: e.target.value as
                            | 'flat-borders'
                            | 'tonal-surfaces'
                            | 'elevated-cards',
                        })
                      }
                      className="w-full h-8 px-2 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                    >
                      <option value="flat-borders">Flat Borders</option>
                      <option value="tonal-surfaces">Tonal Surfaces</option>
                      <option value="elevated-cards">Elevated Cards</option>
                    </select>
                  </div>
                  <div>
                    <span className="block text-[11.5px] font-medium text-[#515466] mb-1.5">Motion Intensity</span>
                    <div className="grid grid-cols-3 p-0.5 rounded-lg bg-black/[0.05]">
                      {(['none', 'subtle', 'expressive'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateLayout({ motionIntensity: m })}
                          className={`py-1 text-[11.5px] capitalize rounded-md ${
                            id.layout.motionIntensity === m
                              ? 'bg-white text-[#171923] font-medium shadow-xs'
                              : 'text-[#515466]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-end">
                    <label className="w-full flex items-center justify-between py-1.5 px-3 rounded-lg bg-[#F7F8FC] border border-black/[0.08] cursor-pointer">
                      <span className="text-[12px] font-medium text-[#171923]">Sticky Header</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={id.layout.stickyHeader}
                        onClick={() => updateLayout({ stickyHeader: !id.layout.stickyHeader })}
                        className={`w-8 h-[18px] rounded-full p-0.5 flex items-center transition-colors ${
                          id.layout.stickyHeader
                            ? 'bg-[#6557E8] justify-end'
                            : 'bg-black/[0.14] justify-start'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
                      </button>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Persistent Live Identity Preview */}
      <aside className="hidden xl:flex w-[340px] shrink-0 border-l border-black/[0.08] bg-white flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-black/[0.07]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#818597]">
            Live Token Preview
          </div>
        </div>
        <div className="flex-1 overflow-y-auto studio-scrollbar p-4">
          <PreviewFrame
            identity={id}
            className="rounded-2xl border overflow-hidden p-4 flex flex-col gap-4"
            style={{
              borderColor: 'var(--vp-border)',
              boxShadow: 'var(--vp-shadow-sm)',
            }}
          >
            <div>
              <span
                style={{
                  display: 'inline-block',
                  padding: '2px 8px',
                  fontSize: 10.5,
                  fontWeight: 500,
                  borderRadius: 'var(--vp-radius-badge)',
                  background: 'color-mix(in srgb, var(--vp-accent) 12%, transparent)',
                  color: 'var(--vp-accent)',
                  marginBottom: 8,
                }}
              >
                {id.personalityName}
              </span>
              <h3
                style={{
                  fontFamily: 'var(--vp-font-heading)',
                  fontWeight: id.typography.headingWeight,
                  fontSize: 21,
                  lineHeight: 1.15,
                  letterSpacing: 'var(--vp-heading-tracking)',
                  color: 'var(--vp-text)',
                  margin: 0,
                }}
              >
                Clear hierarchy, calm surfaces.
              </h3>
              <p
                style={{
                  fontSize: 12.5,
                  lineHeight: id.typography.bodyLineHeight,
                  color: 'var(--vp-text-secondary)',
                  marginTop: 6,
                }}
              >
                Every token propagates directly across navigation, forms, tables, and prompt output.
              </p>
            </div>

            <div
              style={{
                padding: 12,
                borderRadius: 'var(--vp-radius-card)',
                background: 'var(--vp-card-bg)',
                border: '1px solid var(--vp-card-border)',
                boxShadow: 'var(--vp-card-shadow)',
              }}
            >
              <div style={{ fontSize: 10.5, color: 'var(--vp-text-muted)' }}>Contrast Ratio</div>
              <div className="vp-tabular" style={{ fontSize: 20, fontWeight: 600, color: 'var(--vp-text)', fontFamily: 'var(--vp-font-mono)' }}>
                {bodyContrast}:1
              </div>
              <div style={{ fontSize: 11, color: 'var(--vp-success)', marginTop: 2 }}>
                ● WCAG {getWcagRating(bodyContrast)}
              </div>
            </div>

            <input
              readOnly
              value="Semantic input token preview"
              style={{
                padding: '7px 10px',
                fontSize: 12,
                borderRadius: 'var(--vp-radius-input)',
                border: '1px solid var(--vp-border)',
                background: 'var(--vp-surface)',
                color: 'var(--vp-text)',
              }}
            />

            <div style={{ display: 'flex', gap: 8 }}>
              <span
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '8px 12px',
                  fontSize: 12,
                  fontWeight: 500,
                  borderRadius: 'var(--vp-radius-button)',
                  background: 'var(--vp-accent)',
                  color: 'var(--vp-accent-fg)',
                }}
              >
                Primary Action
              </span>
              <span
                style={{
                  padding: '8px 12px',
                  fontSize: 12,
                  fontWeight: 500,
                  borderRadius: 'var(--vp-radius-button)',
                  background: 'var(--vp-surface)',
                  color: 'var(--vp-text)',
                  border: '1px solid var(--vp-border)',
                }}
              >
                Outline
              </span>
            </div>
          </PreviewFrame>
        </div>
      </aside>

      <ConfirmDialog
        open={pendingDeletePalette !== null}
        title={`Delete palette "${pendingDeletePalette?.name ?? ''}"?`}
        description="This removes the saved custom palette from your local IndexedDB library."
        confirmLabel="Delete Palette"
        onCancel={() => setPendingDeletePalette(null)}
        onConfirm={() => {
          if (pendingDeletePalette) deleteCustomPalette(pendingDeletePalette.id);
          setPendingDeletePalette(null);
        }}
      />
    </div>
  );
};
