import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FolderOpen,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { StudioSection } from '@/types/schema';

interface BandNavProps {
  onEnterStudio: (section?: StudioSection) => void;
}

const ROUTES = ['Landing', 'Dashboard', 'Auth', 'Settings'] as const;
type RouteKey = (typeof ROUTES)[number];

const PLAYBOOK_ITEMS = [
  {
    id: '01',
    file: '01-setup.md',
    title: 'Workspace & Tooling Setup',
    summary: 'Establishes folder structure (prompts/, references/, tokens/), strict TypeScript, local fonts, and root --vp-* CSS variables.',
  },
  {
    id: '02',
    file: '02-taste.md',
    title: 'Taste & Originality Calibration',
    summary: 'Enforces "Take inspiration, don’t copy", mood keywords, visual references, cubic-bezier curves, 10 named animations, and UI inventory.',
  },
  {
    id: '03',
    file: '03-build.md',
    title: 'Feature Build & Hardening',
    summary: 'Delivers SQL DDL schema, API contracts, GDPR/CCPA hard-delete cascade, 18-point production security gate, and automated QA.',
  },
] as const;

const FAQ_ITEMS = [
  {
    q: 'How is VYRA different from a website builder or template gallery?',
    a: 'VYRA does not host websites or lock you into rigid templates. It connects visual design decisions, HCI usability rules, database schemas, legal compliance, and security checks into clean engineering specifications your AI assistant or team can build directly.',
  },
  {
    q: 'Does VYRA send my projects, prompts, or data to any server?',
    a: 'Never. VYRA is 100% local-first. Every font, icon, component preview, validation engine, and IndexedDB store runs offline on your machine with zero accounts, zero telemetry, and zero external API keys.',
  },
  {
    q: 'Why run VYRA as a desktop app instead of just in the browser?',
    a: 'The native Electron desktop shell opens straight into your workspace and adds secure OS-level folder scaffolding: click "Initialize Folder Directly", pick a destination directory, and VYRA writes vyra.json, tokens.css, CLAUDE.md, .cursorrules, playbooks, and specs straight to disk.',
  },
  {
    q: 'Which AI coding assistants work with VYRA outputs?',
    a: 'Every tool that reads Markdown or rules files. Export the 13-part Master Spec, focused 16-format prompts, 3-stage sequential playbook, or one-click CLAUDE.md, .cursorrules, and IMPLEMENTATION_TASKS.md bundles.',
  },
  {
    q: 'How does the GDPR / CCPA hard-delete & ADA compliance shield help?',
    a: 'AI coding tools routinely skip screen-reader semantics and implement "delete account" by merely hiding profiles. VYRA encodes mandatory keyboard/ARIA rules, cascading hard-delete plans across every modeled entity (anonymizing financial ledgers where required), and third-party subprocessor disclosure tables — while reminding you to verify privacy policies with a qualified attorney.',
  },
  {
    q: 'What does the zero-dependency VYRA CLI do?',
    a: 'The CLI (cli/vyra.mjs) runs on Windows PowerShell, CMD, macOS, and Linux with zero external packages: vyra init scaffolds the workspace, vyra validate --production enforces the 18-point launch gate (CI exit code 1 on failure), vyra export writes any artifact, and vyra preview summarizes your config.',
  },
];

export const VisualCraftShowcase: React.FC<BandNavProps> = ({ onEnterStudio }) => {
  const [route, setRoute] = useState<RouteKey>('Dashboard');

  return (
    <motion.section
      id="vyra-design"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-[1140px] mx-auto px-6 py-16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[0.88fr_1.12fr] gap-10 items-center">
        <div className="flex flex-col items-start gap-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6557E8]">
            01 · Design Studio &amp; Multi-Page Preview
          </span>
          <h2 className="text-[32px] font-semibold tracking-[-0.028em] leading-[1.12] text-[#1A1C1E]">
            One design system. Every page route.
          </h2>
          <p className="text-[14.5px] text-[#5A5E63] leading-[1.6]">
            Explore 16 navigation architectures and 86 UI &amp; animated SVG chart variants — then inspect how every token behaves across Landing, Dashboard, Auth, and Settings routes in desktop, tablet, or mobile frames.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => onEnterStudio('preview')}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-[9px] bg-[#1A1C1E] hover:bg-[#26293A] text-white text-[12.5px] font-medium transition-colors"
            >
              Open Multi-Page Preview <ArrowRight size={13.5} />
            </button>
            <button
              type="button"
              onClick={() => onEnterStudio('explore')}
              className="h-9 px-3.5 rounded-[9px] border border-[#EAEAE6] hover:border-[#6557E8] text-[12.5px] font-medium text-[#1A1C1E] transition-colors"
            >
              Browse 102 Variants
            </button>
          </div>
        </div>

        <div className="rounded-[24px] bg-[#F9F9F8] border border-[#EAEAE6] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex p-1 rounded-full bg-white border border-[#EAEAE6]">
              {ROUTES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoute(r)}
                  className={`relative px-3 py-1 rounded-full text-[11.5px] font-medium transition-colors z-10 ${
                    route === r ? 'text-white' : 'text-[#5A5E63] hover:text-[#1A1C1E]'
                  }`}
                >
                  {route === r && (
                    <motion.span
                      layoutId="vyra-route-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#6557E8] -z-10"
                    />
                  )}
                  {r}
                </button>
              ))}
            </div>
            <span className="font-mono text-[10.5px] text-[#8B8F96]">HCI Lens ready</span>
          </div>

          <div className="rounded-2xl bg-white border border-[#EAEAE6] p-5 min-h-[210px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {route === 'Landing' && (
                <motion.div
                  key="r-landing"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-center flex flex-col items-center gap-3 py-3"
                >
                  <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#6557E8]">
                    Editorial Hero · Centered
                  </span>
                  <div className="text-[20px] font-semibold text-[#1A1C1E] tracking-[-0.02em]">
                    Clarity before complexity.
                  </div>
                  <div className="w-44 h-2 rounded-full bg-[#EAEAE6]" />
                  <div className="flex gap-2 pt-1">
                    <span className="h-7 px-3.5 rounded-[8px] bg-[#6557E8] text-white text-[11px] font-medium inline-flex items-center">
                      Start Building
                    </span>
                    <span className="h-7 px-3.5 rounded-[8px] border border-[#EAEAE6] text-[#1A1C1E] text-[11px] font-medium inline-flex items-center">
                      Read Spec
                    </span>
                  </div>
                </motion.div>
              )}

              {route === 'Dashboard' && (
                <motion.div
                  key="r-dashboard"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 sm:grid-cols-[1.25fr_0.75fr] gap-3 items-center"
                >
                  <div className="rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] p-3.5">
                    <div className="flex justify-between text-[11px] font-semibold text-[#1A1C1E] mb-2">
                      <span>MRR Growth</span>
                      <span className="text-[#2F7A5D] font-mono">+24.8%</span>
                    </div>
                    <div className="h-24 flex items-end gap-2 pt-2">
                      {[34, 48, 42, 64, 58, 76, 92].map((h, i) => (
                        <motion.span
                          key={i}
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{ duration: 0.35, delay: i * 0.04 }}
                          style={{ height: `${h}%`, transformOrigin: 'bottom' }}
                          className="flex-1 rounded-t-md bg-[#6557E8]"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] p-3.5 flex flex-col items-center gap-2">
                    <svg viewBox="0 0 80 80" className="w-16 h-16 -rotate-90" aria-hidden="true">
                      <circle cx="40" cy="40" r="28" fill="none" stroke="#EAEAE6" strokeWidth="10" />
                      <circle cx="40" cy="40" r="28" fill="none" stroke="#6557E8" strokeWidth="10" strokeDasharray="138 180" strokeLinecap="round" />
                    </svg>
                    <span className="text-[12px] font-semibold text-[#1A1C1E] vp-tabular">78% Allocated</span>
                  </div>
                </motion.div>
              )}

              {route === 'Auth' && (
                <motion.div
                  key="r-auth"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="max-w-[280px] mx-auto w-full rounded-xl border border-[#EAEAE6] p-4 flex flex-col gap-2.5"
                >
                  <div className="text-[13px] font-semibold text-[#1A1C1E] text-center">Sign in with Passkey</div>
                  <div className="h-8 rounded-lg bg-[#F9F9F8] border border-[#EAEAE6]" />
                  <div className="h-8 rounded-lg bg-[#F9F9F8] border border-[#EAEAE6]" />
                  <div className="h-8 rounded-lg bg-[#6557E8] text-white text-[11px] font-medium flex items-center justify-center">
                    Continue Securely
                  </div>
                </motion.div>
              )}

              {route === 'Settings' && (
                <motion.div
                  key="r-settings"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col gap-2.5"
                >
                  <div className="p-3 rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] flex items-center justify-between">
                    <span className="text-[12px] font-medium text-[#1A1C1E]">Export Personal Data (JSON)</span>
                    <span className="text-[10.5px] px-2 py-0.5 rounded-md bg-white border border-[#EAEAE6] text-[#5A5E63]">Ready</span>
                  </div>
                  <div className="p-3 rounded-xl border border-[#C33D4D]/35 bg-red-500/[0.04] flex items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[#C33D4D]">Permanent Account Deletion</span>
                    <span className="text-[10.5px] px-2.5 py-1 rounded-md bg-[#C33D4D] text-white font-medium">GDPR Hard-Delete</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export const TactileMotionShowcase: React.FC<BandNavProps> = ({ onEnterStudio }) => {
  const [mag, setMag] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  return (
    <motion.section
      id="vyra-motion"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#F9F9F8] border-y border-[#EAEAE6]"
    >
      <div className="max-w-[1140px] mx-auto px-6 py-16 flex flex-col gap-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[600px]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6557E8]">
              02 · Experience Studio &amp; Motion Lab v2
            </span>
            <h2 className="text-[32px] font-semibold tracking-[-0.028em] leading-[1.12] text-[#1A1C1E] mt-1">
              Tactile motion, backed by HCI science.
            </h2>
            <p className="text-[14.5px] text-[#5A5E63] mt-2 leading-relaxed">
              Play with live micro-interactions right here — then calibrate custom cubic-bezier curves, 9 HCI laws, and all 10 named signature animations inside Motion Lab.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEnterStudio('experience')}
            className="h-9 px-4 inline-flex items-center gap-1.5 rounded-[9px] bg-white border border-[#EAEAE6] hover:border-[#6557E8] text-[#1A1C1E] text-[12.5px] font-medium transition-colors"
          >
            Open Motion Lab <ArrowRight size={13.5} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Magnetic Button */}
          <div
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
              const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
              setMag({ x: Math.max(-14, Math.min(14, dx)), y: Math.max(-10, Math.min(10, dy)) });
            }}
            onMouseLeave={() => setMag({ x: 0, y: 0 })}
            className="rounded-[20px] bg-white border border-[#EAEAE6] p-6 flex flex-col gap-4 min-h-[200px]"
          >
            <div className="flex-1 flex items-center justify-center">
              <button
                type="button"
                onClick={() => onEnterStudio('experience')}
                style={{
                  transform: `translate(${mag.x}px, ${mag.y}px)`,
                  transition: mag.x === 0 && mag.y === 0 ? 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)' : 'transform 80ms linear',
                }}
                className="px-5 py-2.5 rounded-[10px] bg-[#6557E8] text-white text-[13px] font-medium shadow-md"
              >
                Magnetic Button
              </button>
            </div>
            <div>
              <div className="text-[13px] font-semibold text-[#1A1C1E]">Cursor Proximity Pull</div>
              <div className="text-[11.5px] text-[#8B8F96] mt-0.5">Move your pointer around the card to feel the spring snap-back.</div>
            </div>
          </div>

          {/* 3D Tilt Card */}
          <div
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const px = (e.clientX - r.left) / r.width - 0.5;
              const py = (e.clientY - r.top) / r.height - 0.5;
              setTilt({ rx: -py * 14, ry: px * 14 });
            }}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            className="rounded-[20px] bg-white border border-[#EAEAE6] p-6 flex flex-col gap-4 min-h-[200px]"
            style={{ perspective: 520 }}
          >
            <div className="flex-1 flex items-center justify-center">
              <div
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: tilt.rx === 0 ? 'transform 260ms ease' : 'transform 60ms linear',
                }}
                className="w-44 h-24 rounded-2xl bg-[#1A1C1E] text-white p-4 flex flex-col justify-between shadow-lg"
              >
                <span className="font-mono text-[10px] text-[#B7ACFF]">3D Tilt Surface</span>
                <span className="text-[13px] font-semibold">VYRA · 94/100 HCI</span>
              </div>
            </div>
            <div>
              <div className="text-[13px] font-semibold text-[#1A1C1E]">Perspective Lean</div>
              <div className="text-[11.5px] text-[#8B8F96] mt-0.5">Capped safely under 8° with instant reduced-motion fallback.</div>
            </div>
          </div>

          {/* Transition Curve */}
          <div className="rounded-[20px] bg-white border border-[#EAEAE6] p-6 flex flex-col gap-4 min-h-[200px]">
            <div className="flex-1 flex items-center justify-center">
              <svg viewBox="0 0 120 72" className="w-36 h-20" role="img" aria-label="VYRA fluid cubic-bezier curve">
                <line x1="12" y1="62" x2="108" y2="10" stroke="#EAEAE6" strokeDasharray="3 3" strokeWidth="1.2" />
                <line x1="12" y1="62" x2="34" y2="10" stroke="#B7ACFF" strokeWidth="1.2" />
                <line x1="108" y1="10" x2="46" y2="10" stroke="#B7ACFF" strokeWidth="1.2" />
                <path d="M 12 62 C 34 10, 46 10, 108 10" fill="none" stroke="#6557E8" strokeWidth="3" strokeLinecap="round" />
                <circle cx="34" cy="10" r="3.5" fill="#6557E8" />
                <circle cx="46" cy="10" r="3.5" fill="#7667F8" />
              </svg>
            </div>
            <div>
              <div className="text-[13px] font-semibold text-[#1A1C1E]">Custom Bezier Builder</div>
              <div className="text-[11.5px] font-mono text-[#6557E8] mt-0.5">cubic-bezier(0.22, 1, 0.36, 1)</div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export const ComplianceShieldShowcase: React.FC<BandNavProps> = ({ onEnterStudio }) => (
  <motion.section
    id="vyra-security"
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    className="max-w-[1140px] mx-auto px-6 py-16"
  >
    <div className="max-w-[660px] mb-9">
      <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6557E8]">
        03 · Systems &amp; Stack
      </span>
      <h2 className="text-[32px] font-semibold tracking-[-0.028em] leading-[1.12] text-[#1A1C1E] mt-1">
        Ship safe by default. Never miss a legal or security gate.
      </h2>
      <p className="text-[14.5px] text-[#5A5E63] mt-2 leading-relaxed">
        AI assistants forget keyboard accessibility, privacy disclosures, and real account deletion. VYRA bakes them directly into your schema, prompt, and CLI CI gate.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[
        {
          icon: Scale,
          label: 'ADA & Privacy Shield',
          title: 'Built for real compliance review',
          desc: 'Strict screen-reader & keyboard enforcement plus a third-party subprocessor manifest (Stripe, OpenAI, Analytics, Sentry) ready for your attorney.',
          tag: 'No copy-paste templates',
        },
        {
          icon: Lock,
          label: 'GDPR / CCPA Hard Delete',
          title: 'Real cascading PII purge',
          desc: 'Explicitly forbids profile-hiding soft deletes. Generates atomic hard-delete cascades, financial ledger anonymization, and session revocation.',
          tag: 'auth-account-deletion included',
        },
        {
          icon: ShieldCheck,
          label: '18-Point Production Gate',
          title: 'Enforced in your terminal',
          desc: 'Audit unused packages, git secrets, rate limits, IDOR access control, password hashing, CORS, headers, env vars, and least-privilege DB access.',
          tag: 'vyra validate --production',
        },
      ].map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.title}
            className="rounded-[20px] bg-white border border-[#EAEAE6] p-6 flex flex-col gap-3"
          >
            <span className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#6557E8] flex items-center justify-center">
              <Icon size={17} />
            </span>
            <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
              {c.label}
            </div>
            <h3 className="text-[16px] font-semibold text-[#1A1C1E]">{c.title}</h3>
            <p className="text-[13px] text-[#5A5E63] leading-relaxed">{c.desc}</p>
            <span className="mt-auto pt-2 font-mono text-[10.5px] text-[#6557E8]">{c.tag}</span>
          </div>
        );
      })}
    </div>

    <div className="mt-6">
      <button
        type="button"
        onClick={() => onEnterStudio('architecture')}
        className="h-9 px-4 inline-flex items-center gap-1.5 rounded-[9px] bg-[#1A1C1E] hover:bg-[#26293A] text-white text-[12.5px] font-medium transition-colors"
      >
        Inspect Compliance &amp; Hardening <ArrowRight size={13.5} />
      </button>
    </div>
  </motion.section>
);

export const PlaybookAndDesktopShowcase: React.FC<BandNavProps> = ({ onEnterStudio }) => {
  const [activePb, setActivePb] = useState<'01' | '02' | '03'>('02');
  const currentPb = PLAYBOOK_ITEMS.find((p) => p.id === activePb) ?? PLAYBOOK_ITEMS[0];

  return (
    <motion.section
      id="vyra-desktop"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#F9F9F8] border-y border-[#EAEAE6]"
    >
      <div className="max-w-[1140px] mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left: 3-Stage Playbook */}
        <div className="rounded-[24px] bg-white border border-[#EAEAE6] p-6 sm:p-7 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6557E8]">
              <Sparkles size={13} /> 3-Stage AI Playbook
            </span>
            <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#6557E8]">
              Take inspiration, don&apos;t copy
            </span>
          </div>
          <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[#1A1C1E]">
            Three focused prompts instead of one messy wall of text.
          </h3>

          <div className="flex flex-col gap-2">
            {PLAYBOOK_ITEMS.map((item) => {
              const active = activePb === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePb(item.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all ${
                    active
                      ? 'bg-[#F5F3FF] border-[#6557E8]/50'
                      : 'bg-[#F9F9F8] border-[#EAEAE6] hover:border-[#CFD4E0]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#1A1C1E]">
                      <span className="font-mono text-[#6557E8] mr-2">{item.id}</span>
                      {item.title}
                    </span>
                    <code className="font-mono text-[10px] text-[#8B8F96]">{item.file}</code>
                  </div>
                  {active && (
                    <p className="text-[12px] text-[#5A5E63] mt-1.5 leading-relaxed">
                      {item.summary}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-auto pt-2 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-[#8B8F96]">
              Active: prompts/{currentPb.file}
            </span>
            <button
              type="button"
              onClick={() => onEnterStudio('prompt')}
              className="text-[12.5px] font-semibold text-[#6557E8] hover:underline inline-flex items-center gap-1"
            >
              Open Specifications <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Right: Electron Desktop + CLI */}
        <div className="rounded-[24px] bg-[#1A1C1E] border border-[#26293A] p-6 sm:p-7 text-white flex flex-col gap-5">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#B7ACFF]">
            <span className="inline-flex items-center gap-1.5">
              <Terminal size={13} /> Desktop App &amp; Zero-Dep CLI
            </span>
            <span className="text-white/45">Win · macOS · Linux</span>
          </div>

          <h3 className="text-[22px] font-semibold tracking-[-0.02em]">
            Native on your desktop. Fluent in your terminal.
          </h3>

          <div className="rounded-xl bg-black/30 border border-white/[0.08] p-4 font-mono text-[12px] leading-[1.8]">
            <div><span className="text-[#7667F8]">$ </span>npm run desktop:dev</div>
            <div className="text-emerald-400">✓ Native sandboxed Electron window ready</div>
            <div className="mt-2"><span className="text-[#7667F8]">$ </span>npx vyra init --name &quot;My App&quot;</div>
            <div className="text-emerald-400">✓ 10 workspace files written locally</div>
            <div className="mt-2"><span className="text-[#7667F8]">$ </span>npm run desktop:dist</div>
            <div className="text-white/65">→ NSIS / Portable .exe · DMG · AppImage</div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-[11.5px] text-white/80">
            {[
              { icon: FolderOpen, text: 'Native folder picker' },
              { icon: Lock, text: 'Zero cloud accounts' },
              { icon: Check, text: 'NO_COLOR CLI support' },
              { icon: ShieldCheck, text: 'Context-isolated IPC' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.text} className="inline-flex items-center gap-2">
                  <Icon size={13} className="text-[#B7ACFF] shrink-0" />
                  <span>{f.text}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-auto pt-1">
            <button
              type="button"
              onClick={() => onEnterStudio('initialize')}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-[9px] bg-[#6557E8] hover:bg-[#7667F8] text-white text-[12.5px] font-medium transition-colors"
            >
              Open Initialize &amp; CLI <ArrowRight size={13.5} />
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export const LandingFaqSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <motion.section
      id="vyra-faq"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-[820px] mx-auto px-6 py-16"
    >
      <div className="text-center mb-9">
        <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6557E8]">
          Frequently Asked Questions
        </span>
        <h2 className="text-[30px] font-semibold tracking-[-0.025em] text-[#1A1C1E] mt-1">
          Everything you need to know.
        </h2>
      </div>

      <div className="rounded-[20px] bg-white border border-[#EAEAE6] divide-y divide-[#EAEAE6] overflow-hidden">
        {FAQ_ITEMS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F9F9F8] transition-colors"
              >
                <span className="text-[14px] font-semibold text-[#1A1C1E]">{item.q}</span>
                <ChevronDown
                  size={16}
                  className={`text-[#8B8F96] shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-[#6557E8]' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-4 text-[13px] text-[#5A5E63] leading-[1.6]">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
};
