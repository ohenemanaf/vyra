import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Code2,
  Compass,
  Layers,
  Monitor,
  Rocket,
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
      className="h-screen w-screen overflow-y-auto studio-scrollbar bg-[#F9F9F8] text-[#1A1C1E]"
    >
      {/* Sticky Shrinking Frosted Alabaster Header */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-200 ${
          scrolled
            ? 'h-14 bg-[#F9F9F8]/88 backdrop-blur-md border-[#EAEAE6]'
            : 'h-16 bg-[#F9F9F8]/95 border-transparent'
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
            className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#5A5E63]"
            aria-label="Landing navigation"
          >
            <button type="button" onClick={() => scrollTo('vyra-design')} className="hover:text-[#1A1C1E] transition-colors">
              Design
            </button>
            <button type="button" onClick={() => scrollTo('vyra-motion')} className="hover:text-[#1A1C1E] transition-colors">
              Motion
            </button>
            <button type="button" onClick={() => scrollTo('vyra-security')} className="hover:text-[#1A1C1E] transition-colors">
              Security
            </button>
            <button type="button" onClick={() => scrollTo('vyra-desktop')} className="hover:text-[#1A1C1E] transition-colors">
              Desktop &amp; CLI
            </button>
            <button type="button" onClick={() => scrollTo('vyra-faq')} className="hover:text-[#1A1C1E] transition-colors">
              FAQ
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onEnterStudio('initialize')}
              className="hidden sm:inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[12.5px] font-medium text-[#1A1C1E] transition-colors"
            >
              <Terminal size={13} />
              Initialize
            </button>
            <button
              type="button"
              onClick={() => onEnterStudio('overview')}
              className="h-8.5 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#1A1C1E] hover:bg-[#2C2F34] text-white text-[12.5px] font-medium shadow-xs transition-colors"
            >
              Open Workspace
              <ArrowRight size={13.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Centered Hero — Clearspace Sanctuary */}
      <section
        id="vyra-top"
        className="bg-[#F9F9F8] border-b border-[#EAEAE6]"
      >
        <div className="max-w-[1140px] mx-auto px-6 pt-18 pb-20 lg:pt-24 lg:pb-24 text-center flex flex-col items-center gap-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#EAEAE6] text-[11.5px] font-medium text-[#5A5E63] shadow-[0_1px_2px_rgba(26,28,30,0.03)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2F7A5D]" />
            VYRA · Design. Define. Develop.
          </span>

          <h1 className="text-[48px] sm:text-[64px] font-semibold tracking-[-0.04em] leading-[1.03] text-[#1A1C1E] max-w-[820px]">
            Space to think.
            <br />
            <span className="text-[#5A5E63]">Clarity to build.</span>
          </h1>

          <p className="text-[19px] sm:text-[21px] font-normal tracking-[-0.015em] text-[#1A1C1E]/85 max-w-[620px]">
            Turn your vision into something buildable — calmly, deliberately, and 100% locally.
          </p>

          <p className="text-[14.5px] text-[#8B8F96] leading-[1.65] max-w-[560px]">
            Compose visual systems, model software architecture, enforce ADA &amp; GDPR compliance, and hand off clean specifications to AI coding assistants without digital clutter.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onEnterStudio('overview')}
              className="h-11 px-6 inline-flex items-center gap-2 rounded-full bg-[#1A1C1E] hover:bg-[#2C2F34] text-white text-[13.5px] font-medium shadow-sm transition-colors"
            >
              Launch Studio Workspace
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => onEnterStudio('initialize')}
              className="h-11 px-5 inline-flex items-center gap-2 rounded-full bg-white border border-[#EAEAE6] hover:border-[#D4D4CE] text-[#1A1C1E] text-[13.5px] font-medium transition-colors"
            >
              <Monitor size={15} className="text-[#2F7A5D]" />
              Desktop &amp; CLI Setup
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-[12px] text-[#8B8F96] pb-4">
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#2F7A5D]" /> Zero cloud accounts
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#2F7A5D]" /> Zero external APIs or CDNs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#2F7A5D]" /> Native Electron app + CLI
            </span>
          </div>

          <HeroInteractiveStage />
        </div>
      </section>

      {/* Metrics Ribbon */}
      <section className="border-b border-[#EAEAE6] bg-white">
        <div className="max-w-[1140px] mx-auto px-6 py-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 text-center sm:text-left">
          {METRICS.map((m) => (
            <div key={m.label} className="flex flex-col gap-0.5">
              <span className="text-[28px] font-semibold tracking-[-0.03em] text-[#1A1C1E] vp-tabular">
                {m.value}
              </span>
              <span className="text-[12px] text-[#8B8F96]">{m.label}</span>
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
      <section className="max-w-[1140px] mx-auto px-6 pt-20 pb-4">
        <div className="text-center max-w-[540px] mx-auto mb-10">
          <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#2F7A5D]">
            Built For Craftspeople
          </span>
          <h2 className="text-[30px] font-semibold tracking-[-0.028em] text-[#1A1C1E] mt-1">
            Structured clarity for everyone who builds.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AUDIENCES.map((a) => {
            const Icon = a.icon;
            return (
              <div
                key={a.title}
                className="rounded-[22px] bg-white border border-[#EAEAE6] p-5 flex flex-col gap-2.5"
              >
                <span className="w-8 h-8 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] text-[#1A1C1E] flex items-center justify-center">
                  <Icon size={14.5} />
                </span>
                <h3 className="text-[14px] font-semibold text-[#1A1C1E]">{a.title}</h3>
                <p className="text-[12.5px] text-[#5A5E63] leading-relaxed">{a.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <LandingFaqSection />

      {/* Floating Charcoal Ink Final CTA Band */}
      <section className="max-w-[1140px] mx-auto px-6 pb-20">
        <div className="rounded-[28px] bg-[#1A1C1E] text-white p-10 sm:p-14 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-xl">
          <div className="max-w-[540px]">
            <VyraLogo variant="dark" size={32} showTagline />
            <h2 className="text-[30px] sm:text-[34px] font-semibold tracking-[-0.03em] mt-4 leading-tight">
              Start with an idea. Build its foundation.
            </h2>
            <p className="text-[14.5px] text-white/68 mt-2 leading-relaxed">
              Open the interactive workspace now, or launch VYRA as a calm native desktop app with direct local folder scaffolding.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onEnterStudio('overview')}
              className="h-11 px-6 inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-[#F2F2F0] text-[#1A1C1E] text-[13.5px] font-medium transition-colors"
            >
              Open VYRA Studio
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => onEnterStudio('initialize')}
              className="h-11 px-5 inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[13px] font-medium transition-colors"
            >
              <Terminal size={14} />
              CLI &amp; Desktop
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EAEAE6] bg-[#F9F9F8]">
        <div className="max-w-[1140px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#8B8F96]">
          <VyraLogo variant="full" size={22} />
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button type="button" onClick={() => scrollTo('vyra-design')} className="hover:text-[#1A1C1E]">Design</button>
            <button type="button" onClick={() => scrollTo('vyra-motion')} className="hover:text-[#1A1C1E]">Motion</button>
            <button type="button" onClick={() => scrollTo('vyra-security')} className="hover:text-[#1A1C1E]">Security</button>
            <button type="button" onClick={() => scrollTo('vyra-desktop')} className="hover:text-[#1A1C1E]">Desktop &amp; CLI</button>
            <button type="button" onClick={() => scrollTo('vyra-faq')} className="hover:text-[#1A1C1E]">FAQ</button>
          </div>
          <span>Design. Define. Develop. · 100% local-first</span>
        </div>
      </footer>
    </div>
  );
};
