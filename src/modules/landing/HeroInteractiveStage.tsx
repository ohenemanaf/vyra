import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Database, Layers, ShieldCheck, Terminal } from 'lucide-react';
import { VyraLogo } from '@/components/VyraLogo';

type StageTab = 'design' | 'define' | 'develop';

const THEMES = [
  { id: 'sage', label: 'Clearspace Sage', accent: '#2F7A5D', soft: '#F3F7F5', border: '#DCE8E2' },
  { id: 'violet', label: 'VYRA Violet', accent: '#6557E8', soft: '#F5F3FF', border: '#EDE9FE' },
  { id: 'ink', label: 'Charcoal Ink', accent: '#1A1C1E', soft: '#F2F2F0', border: '#E5E5E0' },
] as const;

const DEV_TABS = [
  {
    id: 'cli',
    label: 'Terminal',
    lines: [
      { prompt: '$ ', text: 'npx vyra init --config ./vyra.json --dir ./atlas-app', cls: 'text-white' },
      { prompt: '', text: '✓ prompts/01-setup.md, 02-taste.md, 03-build.md', cls: 'text-emerald-400' },
      { prompt: '', text: '✓ references/TASTE_BRIEF.md & tokens.css', cls: 'text-emerald-400' },
      { prompt: '', text: '✓ CLAUDE.md, .cursorrules & IMPLEMENTATION_TASKS.md', cls: 'text-emerald-400' },
      { prompt: '$ ', text: 'npx vyra validate --config ./vyra.json --production', cls: 'text-white mt-2' },
      { prompt: '', text: '✓ Hardening 18/18 · WCAG AAA · GDPR Hard-Delete ready', cls: 'text-emerald-400' },
    ],
  },
  {
    id: 'claude',
    label: 'CLAUDE.md',
    lines: [
      { prompt: '', text: '# CLAUDE.md — Atlas App', cls: 'text-[#B7ACFF]' },
      { prompt: '', text: '- Tokens: consume --vyra-* from tokens.css (zero raw hex)', cls: 'text-white/80' },
      { prompt: '', text: '- Contrast: WCAG 2.2 AA+ (17.5:1 primary measured)', cls: 'text-white/80' },
      { prompt: '', text: '- Deletion: atomic GDPR hard-delete cascade (no soft-hide)', cls: 'text-emerald-400' },
      { prompt: '', text: '- Hardening: 18/18 checks verified via vyra CLI', cls: 'text-white/80' },
    ],
  },
  {
    id: 'taste',
    label: '02-taste.md',
    lines: [
      { prompt: '', text: '# Prompt 2 — Taste & Design Calibration', cls: 'text-[#B7ACFF]' },
      { prompt: '', text: '> Take inspiration, do not copy — keep original identity.', cls: 'text-white/85' },
      { prompt: '', text: '- Mood: Structured, Calm, Tactile, High-Signal', cls: 'text-white/80' },
      { prompt: '', text: '- Motion: cubic-bezier(0.22, 1, 0.36, 1) · 220ms', cls: 'text-white/80' },
      { prompt: '', text: '- Named: Magnetic Button · 3D Tilt · Scroll Reveal (Once)', cls: 'text-emerald-400' },
    ],
  },
] as const;

export const HeroInteractiveStage: React.FC = () => {
  const [tab, setTab] = useState<StageTab>('design');
  const [themeId, setThemeId] = useState<(typeof THEMES)[number]['id']>('sage');
  const [devTab, setDevTab] = useState<(typeof DEV_TABS)[number]['id']>('cli');

  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  const activeDev = DEV_TABS.find((d) => d.id === devTab) ?? DEV_TABS[0];

  const tabs: Array<{
    id: StageTab;
    num: string;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }> = [
    { id: 'design', num: '01', label: 'Design', icon: Layers },
    { id: 'define', num: '02', label: 'Define', icon: Database },
    { id: 'develop', num: '03', label: 'Develop', icon: Terminal },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[980px] mx-auto rounded-[24px] bg-white border border-[#EAEAE6] shadow-[0_18px_50px_rgba(26,28,30,0.06)] overflow-hidden"
    >
      {/* Window Chrome */}
      <div className="px-5 py-3.5 bg-[#F9F9F8] border-b border-[#EAEAE6] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EAEAE6]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#EAEAE6]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#EAEAE6]" />
          </div>
          <VyraLogo variant="full" size={20} />
        </div>

        {/* Animated Stage Segmented Control */}
        <div
          role="tablist"
          aria-label="Preview VYRA workflow layer"
          className="inline-flex p-1 rounded-full bg-white border border-[#EAEAE6] relative"
        >
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative px-3.5 py-1.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors z-10 ${
                  active ? 'text-white' : 'text-[#5A5E63] hover:text-[#1A1C1E]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="vyra-hero-stage-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#1A1C1E] -z-10"
                  />
                )}
                <Icon size={12} />
                <span className="font-mono text-[10.5px] opacity-70">{item.num}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10.5px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-[#2F7A5D] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2F7A5D]" />
          Local · Offline
        </span>
      </div>

      {/* Stage Body */}
      <div className="p-5 sm:p-7 min-h-[296px] flex flex-col justify-center bg-white">
        <AnimatePresence mode="wait">
          {tab === 'design' && (
            <motion.div
              key="stage-design"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-[0.82fr_1.18fr] gap-5 items-center"
            >
              <div className="flex flex-col gap-3.5 text-left">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                  Live Token Propagation
                </div>
                <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-[#1A1C1E] leading-snug">
                  Switch one token. Watch every preview transform instantly.
                </h3>
                <p className="text-[13px] text-[#5A5E63] leading-relaxed">
                  Click a palette swatch below to preview how VYRA drives scoped components, charts, and WCAG contrast checks simultaneously.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {THEMES.map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeId(t.id)}
                        className={`h-8 px-3 rounded-full border text-[11.5px] font-medium inline-flex items-center gap-2 transition-all ${
                          active
                            ? 'bg-white border-[#1A1C1E] text-[#1A1C1E] shadow-xs'
                            : 'bg-[#F9F9F8] border-[#EAEAE6] text-[#5A5E63] hover:border-[#CFD4E0]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: t.accent }}
                        />
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="rounded-2xl border p-4 sm:p-5 transition-colors duration-200"
                style={{ backgroundColor: theme.soft, borderColor: theme.border }}
              >
                <div className="rounded-xl bg-white border border-[#EAEAE6] p-4 shadow-xs flex flex-col gap-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full transition-colors"
                        style={{ backgroundColor: theme.accent }}
                      />
                      <span className="text-[12.5px] font-semibold text-[#1A1C1E]">
                        Revenue Workspace
                      </span>
                    </div>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-[#2F7A5D] font-semibold">
                      17.5:1 AAA
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-left">
                    {[
                      { k: 'Retention', v: '118.4%', d: '+4.2%' },
                      { k: 'HCI Score', v: '94/100', d: 'Exemplary' },
                      { k: 'Variants', v: '102', d: '7-Layer' },
                    ].map((kpi) => (
                      <div
                        key={kpi.k}
                        className="rounded-lg bg-[#F9F9F8] border border-[#EAEAE6] p-2.5"
                      >
                        <div className="text-[10px] text-[#8B8F96]">{kpi.k}</div>
                        <div className="text-[14px] font-semibold text-[#1A1C1E] vp-tabular mt-0.5">
                          {kpi.v}
                        </div>
                        <div
                          className="text-[9.5px] font-semibold mt-0.5 transition-colors"
                          style={{ color: theme.accent }}
                        >
                          {kpi.d}
                        </div>
                      </div>
                    ))}
                  </div>

                  <svg
                    viewBox="0 0 280 54"
                    className="w-full h-12"
                    role="img"
                    aria-label="Live sparkline preview"
                  >
                    <path
                      d="M 4 46 L 44 38 L 84 40 L 124 27 L 164 24 L 204 16 L 244 12 L 276 6 L 276 52 L 4 52 Z"
                      fill={theme.accent}
                      fillOpacity="0.12"
                    />
                    <path
                      d="M 4 46 L 44 38 L 84 40 L 124 27 L 164 24 L 204 16 L 244 12 L 276 6"
                      fill="none"
                      stroke={theme.accent}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-mono text-[10.5px] text-[#8B8F96]">
                      --vyra-primary: {theme.accent}
                    </span>
                    <span
                      className="px-3 py-1 rounded-[8px] text-[11px] font-medium text-white transition-colors"
                      style={{ backgroundColor: theme.accent }}
                    >
                      Primary Action
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'define' && (
            <motion.div
              key="stage-define"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left"
            >
              <div className="rounded-2xl bg-[#F9F9F8] border border-[#EAEAE6] p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#1A1C1E]">
                    GDPR / CCPA Hard-Delete Cascade
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#6557E8]">
                    Atomic TX
                  </span>
                </div>
                {[
                  { entity: 'User', fields: 'uuid, email, role', rule: 'Hard-delete PII', tone: 'bg-red-500/10 text-[#C33D4D]' },
                  { entity: 'Workspace', fields: 'uuid, owner_id, name', rule: 'Hard-delete cascade', tone: 'bg-red-500/10 text-[#C33D4D]' },
                  { entity: 'Invoice', fields: 'uuid, amount, status', rule: 'Anonymize PII', tone: 'bg-amber-500/15 text-[#A96812]' },
                  { entity: 'Sessions', fields: 'token_hash, expires_at', rule: 'Revoke immediately', tone: 'bg-[#F5F3FF] text-[#6557E8]' },
                ].map((row) => (
                  <div
                    key={row.entity}
                    className="px-3 py-2 rounded-xl bg-white border border-[#EAEAE6] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[12px] font-semibold text-[#1A1C1E]">
                        {row.entity}
                      </div>
                      <div className="font-mono text-[10px] text-[#8B8F96] truncate">
                        {row.fields}
                      </div>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${row.tone}`}>
                      {row.rule}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#F9F9F8] border border-[#EAEAE6] p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1A1C1E]">
                      <ShieldCheck size={14} className="text-[#2F7A5D]" />
                      18-Point Production Gate
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#2F7A5D]">
                      18/18 Ready
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/[0.08] overflow-hidden mb-3">
                    <div className="h-full w-full rounded-full bg-[#2F7A5D]" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-[#5A5E63]">
                    {[
                      'No leaked git secrets',
                      'Rate limiting active',
                      'Strict CORS allowlist',
                      'Argon2id password hash',
                      'Server-only API keys',
                      'CSP & HSTS headers',
                      'IDOR access checks',
                      'Parameterized DB queries',
                    ].map((check) => (
                      <div key={check} className="flex items-center gap-1.5">
                        <Check size={11.5} className="text-[#2F7A5D] shrink-0" />
                        <span>{check}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-[11px] text-[#5A5E63] pt-2 border-t border-[#EAEAE6] flex items-center justify-between gap-3">
                  <span>Clarity Readiness Streak</span>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {Array.from({ length: 16 }, (_, i) => (
                      <span
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full ${i < 13 ? 'bg-[#2F7A5D]' : 'bg-[#E5E5E0]'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'develop' && (
            <motion.div
              key="stage-develop"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl bg-[#1A1C1E] border border-[#26293A] p-5 text-left text-white font-mono text-[12.5px] leading-[1.8]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-white/[0.08]">
                <div className="inline-flex gap-1">
                  {DEV_TABS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDevTab(d.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] transition-colors ${
                        devTab === d.id
                          ? 'bg-[#6557E8] text-white font-semibold'
                          : 'text-white/55 hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <span className="text-[10.5px] text-white/40">Zero external dependencies</span>
              </div>
              <div className="flex flex-col gap-0.5 min-h-[146px]">
                {activeDev.lines.map((line, i) => (
                  <div key={i} className={line.cls}>
                    {line.prompt && <span className="text-[#7667F8]">{line.prompt}</span>}
                    <span>{line.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
