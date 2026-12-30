import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Code2,
  Compass,
  Layers,
  Monitor,
  Rocket,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { VyraLogo } from '@/components/VyraLogo';
import type { StudioSection } from '@/types/schema';
import { HeroInteractiveStage } from './HeroInteractiveStage';
import {
  ComplianceShieldShowcase,
  LandingFaqSection,
  PlaybookAndDesktopShowcase,
  TactileMotionShowcase,
  VisualCraftShowcase,
} from './InteractiveShowcaseBands';

interface LandingPageViewProps {
  onEnterStudio: (section?: StudioSection) => void;
}

const METRICS = [
  { value: '102', label: 'Live Variants' },
  { value: '17', label: 'Domain Blueprints' },
  { value: '16', label: 'Prompt Formats' },
  { value: '9', label: 'HCI Law Evaluators' },
  { value: '18', label: 'Security Checks' },
  { value: '100%', label: 'Local & Offline' },
];

const AUDIENCES = [
  {
    icon: Compass,
    title: 'Design Engineers',
    desc: 'Unite tokens, spacing scales, motion curves, and accessible specs without drifting during implementation.',
  },
  {
    icon: Rocket,
    title: 'Indie Founders',
    desc: 'Catch ADA, GDPR hard-delete, and security launch blind spots before shipping your first SaaS.',
  },
  {
    icon: Layers,
    title: 'Product Teams',
    desc: 'Share portable vyra.json files, phased implementation tasks, and consistent review rubrics locally.',
  },
  {
    icon: Code2,
    title: 'AI-First Builders',
    desc: 'Feed Claude Code, Cursor, or any coding assistant crisp 3-stage playbooks instead of vague prompts.',
  },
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
            ? 'h-14 bg-white/84 backdrop-blur-md border-[#E6E8EF]'
            : 'h-16 bg-white/95 border-transparent'
        }`}
      >
        <div className="max-w-[1140px] mx-auto h-full px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollTo('vyra-top')}
            className="text-left focus:outline-none"
            aria-label="VYRA Home"
          >
            <VyraLogo variant="full" size={28} />
          </button>

          <nav
            className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#515466]"
            aria-label="Landing navigation"
          >
            <button type="button" onClick={() => scrollTo('vyra-design')} className="hover:text-[#171923] transition-colors">
              Design
            </button>
            <button type="button" onClick={() => scrollTo('vyra-motion')} className="hover:text-[#171923] transition-colors">
              Motion
            </button>
            <button type="button" onClick={() => scrollTo('vyra-security')} className="hover:text-[#171923] transition-colors">
              Security
            </button>
            <button type="button" onClick={() => scrollTo('vyra-desktop')} className="hover:text-[#171923] transition-colors">
              Desktop &amp; CLI
            </button>
            <button type="button" onClick={() => scrollTo('vyra-faq')} className="hover:text-[#171923] transition-colors">
              FAQ
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onEnterStudio('initialize')}
              className="hidden sm:inline-flex items-center gap-1.5 h-8.5 px-3 rounded-[9px] border border-[#E6E8EF] bg-white hover:bg-[#F7F8FC] text-[12.5px] font-medium text-[#171923] transition-colors"
            >
              <Terminal size={13} />
              Initialize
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

      {/* Editorial Centered Hero */}
      <section
        id="vyra-top"
        className="bg-gradient-to-b from-[#FFFFFF] via-[#F7F8FC] to-[#F7F8FC] border-b border-[#E6E8EF]"
      >
        <div className="max-w-[1140px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-20 text-center flex flex-col items-center gap-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F5F3FF] border border-[#EDE9FE] text-[11.5px] font-semibold text-[#6557E8]">
            <Sparkles size={12.5} />
            VYRA v2 · Local-First Desktop &amp; CLI
          </span>

          <h1 className="text-[46px] sm:text-[62px] font-semibold tracking-[-0.04em] leading-[1.03] text-[#171923] max-w-[820px]">
            Design. Define.{' '}
            <span className="text-[#6557E8]">Develop.</span>
          </h1>

          <p className="text-[19px] sm:text-[22px] font-medium tracking-[-0.015em] text-[#171923] max-w-[640px]">
            Turn your vision into something buildable.
          </p>

          <p className="text-[15px] text-[#515466] leading-[1.6] max-w-[580px]">
            A calm, tactile workspace to compose interfaces, model system architecture, enforce ADA &amp; GDPR compliance, and hand off precision specifications to AI coding assistants — 100% locally.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onEnterStudio('overview')}
              className="h-11 px-6 inline-flex items-center gap-2 rounded-[10px] bg-[#6557E8] hover:bg-[#5144CB] text-white text-[13.5px] font-medium shadow-sm transition-colors"
            >
              Launch Studio Workspace
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => onEnterStudio('initialize')}
              className="h-11 px-5 inline-flex items-center gap-2 rounded-[10px] bg-white border border-[#E6E8EF] hover:border-[#6557E8]/55 text-[#171923] text-[13.5px] font-medium transition-colors"
            >
              <Monitor size={15} className="text-[#6557E8]" />
              Desktop &amp; CLI Setup
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-[12px] text-[#818597] pb-4">
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#17865B]" /> Zero cloud accounts
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#17865B]" /> Zero external APIs or CDNs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#17865B]" /> Native Electron app + CLI
            </span>
          </div>

          <HeroInteractiveStage />
        </div>
      </section>

      {/* Metrics Ribbon */}
      <section className="border-b border-[#E6E8EF] bg-white">
        <div className="max-w-[1140px] mx-auto px-6 py-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 text-center sm:text-left">
          {METRICS.map((m) => (
            <div key={m.label} className="flex flex-col gap-0.5">
              <span className="text-[28px] font-semibold tracking-[-0.03em] text-[#171923] vp-tabular">
                {m.value}
              </span>
              <span className="text-[12px] text-[#818597]">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Tactile Interactive Showcases */}
      <VisualCraftShowcase onEnterStudio={onEnterStudio} />
      <TactileMotionShowcase onEnterStudio={onEnterStudio} />
      <ComplianceShieldShowcase onEnterStudio={onEnterStudio} />
      <PlaybookAndDesktopShowcase onEnterStudio={onEnterStudio} />

      {/* Built For Craftspeople */}
      <section className="max-w-[1140px] mx-auto px-6 pt-16 pb-4">
        <div className="text-center max-w-[540px] mx-auto mb-9">
          <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6557E8]">
            Built For Craftspeople
          </span>
          <h2 className="text-[30px] font-semibold tracking-[-0.025em] text-[#171923] mt-1">
            Structured clarity for everyone who builds.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AUDIENCES.map((a) => {
            const Icon = a.icon;
            return (
              <div
                key={a.title}
                className="rounded-[18px] bg-[#F7F8FC] border border-[#E6E8EF] p-5 flex flex-col gap-2.5"
              >
                <span className="w-8 h-8 rounded-lg bg-white border border-[#E6E8EF] text-[#6557E8] flex items-center justify-center">
                  <Icon size={15} />
                </span>
                <h3 className="text-[14px] font-semibold text-[#171923]">{a.title}</h3>
                <p className="text-[12.5px] text-[#515466] leading-relaxed">{a.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <LandingFaqSection />

      {/* Floating Dark Ink Final CTA Band */}
      <section className="max-w-[1140px] mx-auto px-6 pb-16">
        <div className="rounded-[24px] bg-[#171923] text-white p-9 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-7 shadow-xl">
          <div className="max-w-[540px]">
            <VyraLogo variant="dark" size={32} showTagline />
            <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] mt-4 leading-tight">
              Start with an idea. Build its foundation.
            </h2>
            <p className="text-[14px] text-white/70 mt-2 leading-relaxed">
              Open the interactive workspace now, or launch VYRA as a native desktop app with direct local folder scaffolding.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onEnterStudio('overview')}
              className="h-11 px-6 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#6557E8] hover:bg-[#7667F8] text-white text-[13.5px] font-medium transition-colors"
            >
              Open VYRA Studio
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => onEnterStudio('initialize')}
              className="h-11 px-5 inline-flex items-center justify-center gap-2 rounded-[10px] bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[13px] font-medium transition-colors"
            >
              <Terminal size={14} />
              CLI &amp; Desktop
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6E8EF] bg-white">
        <div className="max-w-[1140px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#818597]">
          <VyraLogo variant="full" size={22} />
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button type="button" onClick={() => scrollTo('vyra-design')} className="hover:text-[#171923]">Design</button>
            <button type="button" onClick={() => scrollTo('vyra-motion')} className="hover:text-[#171923]">Motion</button>
            <button type="button" onClick={() => scrollTo('vyra-security')} className="hover:text-[#171923]">Security</button>
            <button type="button" onClick={() => scrollTo('vyra-desktop')} className="hover:text-[#171923]">Desktop &amp; CLI</button>
            <button type="button" onClick={() => scrollTo('vyra-faq')} className="hover:text-[#171923]">FAQ</button>
          </div>
          <span>Design. Define. Develop. · 100% local-first</span>
        </div>
      </footer>
    </div>
  );
};
