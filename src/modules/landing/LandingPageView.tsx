import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Cpu,
  FileCode2,
  FolderOpen,
  HeartHandshake,
  Layers,
  Lock,
  Monitor,
  Scale,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { VyraLogo } from '@/components/VyraLogo';
import type { StudioSection } from '@/types/schema';

interface LandingPageViewProps {
  onEnterStudio: (section?: StudioSection) => void;
}

const WORKSPACES: Array<{
  num: string;
  section: StudioSection;
  title: string;
  summary: string;
  highlights: string[];
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  {
    num: '01',
    section: 'explore',
    title: 'Design Studio',
    summary:
      'Compose visual systems with 6 personalities, VYRA Electric Violet tokens, 16 navigation architectures, and 86 UI & chart variants.',
    highlights: ['Explore Gallery (6 full systems)', 'Multi-page preview + HCI Lens', '5 animated SVG chart variants'],
    icon: Compass,
  },
  {
    num: '02',
    section: 'experience',
    title: 'Experience Studio',
    summary:
      'Evaluate 9 canonical HCI laws live, calibrate custom cubic-bezier curves, and preview 10 named signature animations.',
    highlights: ['Transition Curve Builder', '10 interactive signature motions', 'Nielsen 10 & 15-state model'],
    icon: HeartHandshake,
  },
  {
    num: '03',
    section: 'architecture',
    title: 'Systems & Stack',
    summary:
      'Plan proportional full-stack architecture across 17 industry blueprints with live SQL DDL, API contracts, and legal risk shields.',
    highlights: ['GDPR/CCPA hard-delete cascade', 'Subprocessor data-flow manifest', '18-point production launch gate'],
    icon: Cpu,
  },
  {
    num: '04',
    section: 'prompt',
    title: 'Specifications & CLI',
    summary:
      'Compile 16 implementation-ready formats, 3-stage AI prompt playbooks, CLAUDE.md, .cursorrules, and phased task plans locally.',
    highlights: ['40-point persisted checklist', 'Design Taste & Reference Brief', 'VYRA CLI & native desktop init'],
    icon: FileCode2,
  },
];

const METRICS = [
  { value: '102', label: 'Live UI & Nav Variants' },
  { value: '17', label: 'Domain Blueprints' },
  { value: '16', label: 'Prompt Formats' },
  { value: '9', label: 'HCI Law Evaluators' },
  { value: '18', label: 'Production Security Checks' },
  { value: '100%', label: 'Local & Offline' },
];

export const LandingPageView: React.FC<LandingPageViewProps> = ({ onEnterStudio }) => {
  const [scrolled, setScrolled] = useState(false);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 28)}
      className="h-screen w-screen overflow-y-auto studio-scrollbar bg-[#FFFFFF] text-[#171923]"
    >
      {/* Sticky Shrinking Frosted Header */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-200 ${
          scrolled
            ? 'h-14 bg-white/85 backdrop-blur-md border-[#E6E8EF]'
            : 'h-16 bg-white/95 border-transparent'
        }`}
      >
        <div className="max-w-[1180px] mx-auto h-full px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollTo('vyra-top')}
            className="text-left focus:outline-none"
            aria-label="VYRA Home"
          >
            <VyraLogo variant="full" size={28} />
          </button>

          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#515466]" aria-label="Landing navigation">
            <button type="button" onClick={() => scrollTo('vyra-workspaces')} className="hover:text-[#171923] transition-colors">
              Workspaces
            </button>
            <button type="button" onClick={() => scrollTo('vyra-desktop')} className="hover:text-[#171923] transition-colors">
              Desktop &amp; CLI
            </button>
            <button type="button" onClick={() => scrollTo('vyra-compliance')} className="hover:text-[#171923] transition-colors">
              Compliance
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onEnterStudio('initialize')}
              className="hidden sm:inline-flex items-center gap-1.5 h-8.5 px-3 rounded-[9px] border border-[#E6E8EF] bg-white hover:bg-[#F7F8FC] text-[12.5px] font-medium text-[#171923] transition-colors"
            >
              <Terminal size={13} />
              CLI &amp; Desktop
            </button>
            <button
              type="button"
              onClick={() => onEnterStudio('overview')}
              className="h-8.5 px-4 inline-flex items-center gap-1.5 rounded-[9px] bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12.5px] font-medium shadow-xs transition-colors"
            >
              Open Workspace
              <ArrowRight size={13.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="vyra-top" className="relative bg-[#F7F8FC] border-b border-[#E6E8EF] overflow-hidden">
        <div className="max-w-[1180px] mx-auto px-6 pt-16 pb-16 lg:pt-20 lg:pb-20 grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-12 items-center">
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F3FF] border border-[#EDE9FE] text-[11.5px] font-semibold text-[#6557E8]">
              <Layers size={12.5} />
              VYRA v2 · Local-First Desktop &amp; CLI
            </span>

            <h1 className="text-[44px] sm:text-[54px] font-semibold tracking-[-0.035em] leading-[1.05] text-[#171923]">
              Design. Define.{' '}
              <span className="text-[#6557E8]">Develop.</span>
            </h1>

            <p className="text-[19px] sm:text-[21px] font-medium text-[#171923] tracking-[-0.015em] leading-[1.35]">
              Turn your vision into something buildable.
            </p>

            <p className="text-[15px] text-[#515466] leading-[1.6] max-w-[540px]">
              A light-first visual software workspace for designing interfaces, defining system architecture, enforcing ADA &amp; GDPR compliance, and generating structured specifications for AI coding assistants — 100% locally.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onEnterStudio('overview')}
                className="h-11 px-5 inline-flex items-center gap-2 rounded-[9px] bg-[#6557E8] hover:bg-[#5144CB] text-white text-[13.5px] font-medium shadow-sm transition-colors"
              >
                Launch Studio Workspace
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => onEnterStudio('initialize')}
                className="h-11 px-5 inline-flex items-center gap-2 rounded-[9px] bg-white border border-[#E6E8EF] hover:border-[#6557E8]/50 text-[#171923] text-[13.5px] font-medium transition-colors"
              >
                <Monitor size={15} className="text-[#6557E8]" />
                Desktop &amp; CLI Setup
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-[12px] text-[#818597]">
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-[#17865B]" /> No accounts or cloud lock-in
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-[#17865B]" /> Zero external APIs or CDNs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={13} className="text-[#17865B]" /> Electron desktop + CLI included
              </span>
            </div>
          </div>

          {/* Architectural Layered Preview Card */}
          <div className="rounded-2xl bg-white border border-[#E6E8EF] shadow-xl p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EF]">
              <VyraLogo variant="full" size={24} />
              <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-[#17865B] font-semibold">
                17.5:1 AAA
              </span>
            </div>

            {[
              {
                step: '01',
                name: 'Design',
                desc: '102 token-driven variants, Motion Lab v2, multi-page preview',
                color: '#6557E8',
                bg: '#F5F3FF',
              },
              {
                step: '02',
                name: 'Define',
                desc: '17 domain blueprints, SQL DDL, GDPR hard-delete & 18-pt security',
                color: '#7667F8',
                bg: '#F7F8FC',
              },
              {
                step: '03',
                name: 'Develop',
                desc: 'CLAUDE.md, .cursorrules, 3-stage playbook & native CLI scaffold',
                color: '#171923',
                bg: '#F7F8FC',
              },
            ].map((layer) => (
              <div
                key={layer.step}
                className="p-3.5 rounded-xl border border-[#E6E8EF] flex items-start gap-3"
                style={{ backgroundColor: layer.bg }}
              >
                <span
                  className="w-7 h-7 rounded-lg text-white font-mono text-[11px] font-semibold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: layer.color }}
                >
                  {layer.step}
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#171923]">{layer.name} Layer</div>
                  <div className="text-[11.5px] text-[#515466] mt-0.5 leading-snug">{layer.desc}</div>
                </div>
              </div>
            ))}

            <div className="rounded-xl bg-[#171923] px-3.5 py-2.5 font-mono text-[11.5px] text-white/90 flex items-center justify-between gap-2">
              <span className="truncate">
                <span className="text-[#7667F8]">$ </span>npx vyra validate --production
              </span>
              <span className="text-emerald-400 shrink-0">✓ 18/18</span>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-b border-[#E6E8EF] bg-white">
        <div className="max-w-[1180px] mx-auto px-6 py-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {METRICS.map((m) => (
            <div key={m.label} className="flex flex-col gap-0.5">
              <span className="text-[26px] font-semibold tracking-[-0.03em] text-[#171923] vp-tabular">
                {m.value}
              </span>
              <span className="text-[12px] text-[#818597]">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Master Workspaces */}
      <section id="vyra-workspaces" className="max-w-[1180px] mx-auto px-6 py-16">
        <div className="max-w-[620px] mb-10">
          <div className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6557E8] mb-1.5">
            Four Integrated Workspaces
          </div>
          <h2 className="text-[30px] font-semibold tracking-[-0.025em] text-[#171923]">
            Build the foundation before the code.
          </h2>
          <p className="text-[14.5px] text-[#515466] mt-2 leading-relaxed">
            VYRA connects visual design, usability science, system architecture, and AI engineering instructions inside one calm local environment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {WORKSPACES.map((ws) => {
            const Icon = ws.icon;
            return (
              <button
                key={ws.num}
                type="button"
                onClick={() => onEnterStudio(ws.section)}
                className="group text-left rounded-2xl bg-white border border-[#E6E8EF] hover:border-[#6557E8]/55 hover:shadow-md p-6 flex flex-col gap-3.5 transition-all"
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#6557E8] flex items-center justify-center">
                      <Icon size={17} />
                    </span>
                    <div>
                      <div className="font-mono text-[10.5px] text-[#818597]">Workspace {ws.num}</div>
                      <h3 className="text-[16px] font-semibold text-[#171923]">{ws.title}</h3>
                    </div>
                  </div>
                  <ArrowRight size={15} className="text-[#818597] group-hover:text-[#6557E8] group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-[13px] text-[#515466] leading-relaxed">{ws.summary}</p>
                <div className="flex flex-wrap gap-1.5 pt-1 mt-auto">
                  {ws.highlights.map((h) => (
                    <span
                      key={h}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-[#F7F8FC] border border-[#E6E8EF] text-[#515466]"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Desktop App & CLI Section */}
      <section id="vyra-desktop" className="bg-[#F7F8FC] border-y border-[#E6E8EF]">
        <div className="max-w-[1180px] mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] gap-10 items-center">
          <div className="flex flex-col gap-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6557E8]">
              Native Desktop &amp; CLI
            </div>
            <h2 className="text-[30px] font-semibold tracking-[-0.025em] text-[#171923]">
              Built to feel native on your machine.
            </h2>
            <p className="text-[14.5px] text-[#515466] leading-relaxed">
              Launch VYRA as a dedicated Electron desktop application for instant native folder initialization — or run the zero-dependency VYRA CLI straight from PowerShell, macOS, or Linux.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                { icon: FolderOpen, title: 'Direct Folder Scaffolding', desc: 'Pick any directory and write specs, tokens, and playbooks directly.' },
                { icon: Lock, title: '100% Local Persistence', desc: 'All projects, overrides, and snapshots live privately in IndexedDB.' },
                { icon: ShieldCheck, title: 'Hardened Desktop Shell', desc: 'Context-isolated, sandboxed Electron IPC with native OS menus.' },
                { icon: Terminal, title: 'Zero-Dep CLI Companion', desc: 'init, validate --production, export, and preview in any terminal.' },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="p-3.5 rounded-xl bg-white border border-[#E6E8EF]">
                    <Icon size={15} className="text-[#6557E8] mb-2" />
                    <div className="text-[12.5px] font-semibold text-[#171923]">{feat.title}</div>
                    <div className="text-[11.5px] text-[#515466] mt-0.5 leading-snug">{feat.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-[#171923] border border-[#26293A] p-6 text-white shadow-xl font-mono text-[12.5px] leading-[1.75]">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08] text-[11px] text-[#B7ACFF]">
              <span>VYRA CLI · v1.0.0</span>
              <span className="text-white/40">Windows · macOS · Linux</span>
            </div>
            <div><span className="text-[#7667F8]">$ </span>npm run desktop:dev</div>
            <div className="text-emerald-400">✓ Launched native VYRA desktop workspace</div>
            <div className="mt-3"><span className="text-[#7667F8]">$ </span>npx vyra init --name &quot;My App&quot;</div>
            <div className="text-emerald-400">✓ prompts/01-setup.md, 02-taste.md, 03-build.md</div>
            <div className="text-emerald-400">✓ references/TASTE_BRIEF.md &amp; tokens.css</div>
            <div className="text-emerald-400">✓ CLAUDE.md, .cursorrules &amp; IMPLEMENTATION_TASKS.md</div>
            <div className="mt-3"><span className="text-[#7667F8]">$ </span>npx vyra validate --config ./vyra.json --production</div>
            <div className="text-emerald-400">✓ Hardening 18/18 · WCAG AAA · GDPR Hard-Delete ready</div>
          </div>
        </div>
      </section>

      {/* Compliance & Taste Pillars */}
      <section id="vyra-compliance" className="max-w-[1180px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Scale,
              title: 'Legal & GDPR Hard-Delete Shield',
              body: 'Prevent ADA and right-to-be-forgotten blind spots. Model cascading PII purges, anonymize financial ledgers, and declare third-party subprocessors for attorney review.',
            },
            {
              icon: ShieldCheck,
              title: '18-Point Production Hardening',
              body: 'Audit secrets, CORS, security headers, rate limiting, IDOR access checks, DB roles, and debug flags before shipping — enforced via CLI exit codes.',
            },
            {
              icon: Sparkles,
              title: 'Taste-Driven 3-Stage Playbook',
              body: 'Capture 3–5 visual inspirations with explicit "Take inspiration, don’t copy" rules and export focused Setup, Taste, and Build prompts.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="rounded-2xl bg-white border border-[#E6E8EF] p-5 flex flex-col gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#F5F3FF] text-[#6557E8] flex items-center justify-center">
                  <Icon size={16} />
                </span>
                <h3 className="text-[14.5px] font-semibold text-[#171923]">{card.title}</h3>
                <p className="text-[12.5px] text-[#515466] leading-relaxed">{card.body}</p>
              </div>
            );
          })}
        </div>

        {/* Final CTA Band */}
        <div className="mt-14 rounded-2xl bg-[#171923] text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <VyraLogo variant="dark" size={30} showTagline />
            <p className="text-[14px] text-white/70 mt-3 max-w-lg">
              Ready to prepare your next software project with precision? Open the studio or initialize directly on your desktop.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEnterStudio('overview')}
            className="h-11 px-6 inline-flex items-center justify-center gap-2 rounded-[9px] bg-[#6557E8] hover:bg-[#7667F8] text-white text-[13.5px] font-medium shrink-0 transition-colors"
          >
            Open VYRA Studio
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6E8EF] bg-white">
        <div className="max-w-[1180px] mx-auto px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#818597]">
          <VyraLogo variant="full" size={22} />
          <span>Design. Define. Develop. · 100% local-first desktop &amp; CLI workspace.</span>
        </div>
      </footer>
    </div>
  );
};
