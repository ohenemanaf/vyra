import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, ChevronDown, Play } from 'lucide-react';
import { SIGNATURE_ANIMATIONS } from '@/modules/architecture-engine';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { SignatureAnimationId } from '@/types/schema';

const CURVE_PRESETS: Array<{ label: string; bezier: [number, number, number, number] }> = [
  { label: 'VYRA Fluid', bezier: [0.22, 1, 0.36, 1] },
  { label: 'Snappy Out', bezier: [0.2, 0, 0, 1] },
  { label: 'Overshoot Spring', bezier: [0.34, 1.38, 0.64, 1] },
  { label: 'Linear', bezier: [0, 0, 1, 1] },
];

function parseBezier(str: string): [number, number, number, number] {
  const m = str.match(/cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/i);
  if (!m) return [0.22, 1, 0.36, 1];
  return [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
}

const RECOMMENDED_IDS: SignatureAnimationId[] = [
  'scroll-reveal',
  'sticky-frosted-nav',
  'hover-feedback',
  'animated-dropdown',
  'smooth-scrolling',
];

export const SignatureAnimationsLab: React.FC = () => {
  const project = useActiveProject();
  const updateExperienceConfig = useStudioStore((s) => s.updateExperienceConfig);

  const [ballKey, setBallKey] = useState(0);
  const [revealKey, setRevealKey] = useState(0);
  const [magOffset, setMagOffset] = useState({ x: 0, y: 0 });
  const [spotPos, setSpotPos] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [scrolledNav, setScrolledNav] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 60, y: 34, active: false });
  const [bttPulse, setBttPulse] = useState(0);
  const scrollDemoRef = useRef<HTMLDivElement>(null);

  const motionConfig = project?.experienceConfig.motionConfig;
  const bezier = useMemo(
    () => parseBezier(motionConfig?.easingCurve ?? 'cubic-bezier(0.22, 1, 0.36, 1)'),
    [motionConfig?.easingCurve],
  );

  if (!project || !motionConfig) return null;

  const selectedIds = motionConfig.signatureAnimations ?? RECOMMENDED_IDS;

  const setBezier = (next: [number, number, number, number]) => {
    const formatted = `cubic-bezier(${next.map((v) => Number(v.toFixed(2))).join(', ')})`;
    updateExperienceConfig({
      motionConfig: { ...motionConfig, easingCurve: formatted },
    });
    setBallKey((k) => k + 1);
  };

  const toggleSignature = (id: SignatureAnimationId) => {
    const exists = selectedIds.includes(id);
    const next = exists
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];
    updateExperienceConfig({
      motionConfig: { ...motionConfig, signatureAnimations: next },
    });
  };

  const setAllSignatures = (next: SignatureAnimationId[]) => {
    updateExperienceConfig({
      motionConfig: { ...motionConfig, signatureAnimations: next },
    });
  };

  // Bezier SVG coords (0..100 box with padding)
  const p = (x: number, y: number) => ({ x: 14 + x * 72, y: 86 - y * 72 });
  const p0 = p(0, 0);
  const p1 = p(bezier[0], bezier[1]);
  const p2 = p(bezier[2], bezier[3]);
  const p3 = p(1, 1);

  const renderDemoStage = (id: SignatureAnimationId) => {
    if (id === 'magnetic-button') {
      return (
        <div
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
            const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
            setMagOffset({ x: Math.max(-12, Math.min(12, dx)), y: Math.max(-8, Math.min(8, dy)) });
          }}
          onMouseLeave={() => setMagOffset({ x: 0, y: 0 })}
          className="h-full w-full flex items-center justify-center"
        >
          <span
            style={{
              transform: `translate(${magOffset.x}px, ${magOffset.y}px)`,
              transition: magOffset.x === 0 && magOffset.y === 0 ? 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)' : 'transform 90ms linear',
            }}
            className="px-3.5 py-1.5 rounded-[9px] bg-[#6557E8] text-white text-[11px] font-medium shadow-xs select-none"
          >
            Hover near me
          </span>
        </div>
      );
    }

    if (id === 'cursor-spotlight') {
      return (
        <div
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setSpotPos({ x: e.clientX - r.left, y: e.clientY - r.top, active: true });
          }}
          onMouseLeave={() => setSpotPos((prev) => ({ ...prev, active: false }))}
          className="h-full w-full bg-[#1A1C1E] flex items-center justify-center relative overflow-hidden"
          style={{
            backgroundImage: spotPos.active
              ? `radial-gradient(96px circle at ${spotPos.x}px ${spotPos.y}px, rgba(118,103,248,0.42), transparent 68%)`
              : 'none',
          }}
        >
          <span className="px-3 py-1 rounded-lg border border-white/15 bg-white/5 text-[10.5px] text-white/85">
            Move cursor here
          </span>
        </div>
      );
    }

    if (id === 'tilt-card') {
      return (
        <div
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            setTilt({ rx: -py * 16, ry: px * 16 });
          }}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
          className="h-full w-full flex items-center justify-center"
          style={{ perspective: 400 }}
        >
          <div
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: tilt.rx === 0 ? 'transform 260ms ease' : 'transform 60ms linear',
            }}
            className="w-28 h-12 rounded-xl bg-white border border-[#EAEAE6] shadow-md flex items-center justify-center text-[10.5px] font-semibold text-[#1A1C1E]"
          >
            3D Tilt Surface
          </div>
        </div>
      );
    }

    if (id === 'scroll-reveal') {
      return (
        <div className="h-full w-full flex items-center justify-center gap-2">
          <motion.div
            key={revealKey}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#EAEAE6] text-[10.5px] font-medium text-[#1A1C1E] shadow-xs"
          >
            Played once ✓
          </motion.div>
          <button
            type="button"
            onClick={() => setRevealKey((k) => k + 1)}
            aria-label="Replay scroll reveal"
            className="w-6 h-6 rounded-full bg-white border border-black/[0.1] flex items-center justify-center text-[#5A5E63] hover:text-[#6557E8]"
          >
            <Play size={10} fill="currentColor" />
          </button>
        </div>
      );
    }

    if (id === 'sticky-frosted-nav') {
      return (
        <div className="h-full w-full flex flex-col items-center justify-center gap-2 px-3">
          <div
            style={{
              height: scrolledNav ? 24 : 34,
              background: scrolledNav ? 'rgba(255,255,255,0.72)' : '#FFFFFF',
              backdropFilter: scrolledNav ? 'blur(10px)' : 'none',
            }}
            className="w-full rounded-lg border border-[#EAEAE6] px-2.5 flex items-center justify-between text-[10px] font-semibold text-[#1A1C1E] transition-all duration-200"
          >
            <span>VYRA</span>
            <button
              type="button"
              onClick={() => setScrolledNav((s) => !s)}
              className="text-[9.5px] font-medium text-[#6557E8] underline"
            >
              {scrolledNav ? 'Reset' : 'Simulate scroll'}
            </button>
          </div>
        </div>
      );
    }

    if (id === 'hover-feedback') {
      return (
        <div className="h-full w-full flex items-center justify-center">
          <button
            type="button"
            className="px-3.5 py-2 rounded-xl bg-white border border-[#EAEAE6] hover:border-[#6557E8] hover:-translate-y-0.5 hover:shadow-md text-[10.5px] font-medium text-[#1A1C1E] transition-all duration-150"
          >
            Crisp hover lift
          </button>
        </div>
      );
    }

    if (id === 'animated-dropdown') {
      return (
        <div className="h-full w-full flex flex-col items-center justify-center relative">
          <button
            type="button"
            onClick={() => setDdOpen((v) => !v)}
            className="px-3 py-1 rounded-lg bg-white border border-[#EAEAE6] text-[10.5px] font-medium text-[#1A1C1E] inline-flex items-center gap-1"
          >
            Menu <ChevronDown size={11} className={ddOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
          </button>
          {ddOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.14 }}
              className="mt-1 px-2.5 py-1 rounded-lg bg-white border border-[#EAEAE6] shadow-md text-[9.5px] text-[#5A5E63]"
            >
              Specs · Tokens · CLI
            </motion.div>
          )}
        </div>
      );
    }

    if (id === 'custom-cursor') {
      return (
        <div
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setCursorPos({ x: e.clientX - r.left, y: e.clientY - r.top, active: true });
          }}
          onMouseLeave={() => setCursorPos((prev) => ({ ...prev, active: false }))}
          className="h-full w-full flex items-center justify-center relative overflow-hidden cursor-crosshair"
        >
          {cursorPos.active && (
            <span
              style={{ left: cursorPos.x - 10, top: cursorPos.y - 10 }}
              className="w-5 h-5 rounded-full border-2 border-[#6557E8] bg-[#6557E8]/15 absolute pointer-events-none"
            />
          )}
          <span className="text-[10.5px] text-[#5A5E63]">Desktop fine-pointer</span>
        </div>
      );
    }

    if (id === 'smooth-scrolling') {
      return (
        <div className="h-full w-full flex items-center gap-2 px-3">
          <div ref={scrollDemoRef} className="flex-1 h-9 overflow-y-auto studio-scrollbar rounded-lg border border-[#EAEAE6] bg-white px-2 text-[9.5px] leading-8">
            <div className="text-[#1A1C1E] font-medium">Section A · Top</div>
            <div className="text-[#6557E8] font-medium">Section B · Target</div>
          </div>
          <button
            type="button"
            onClick={() => {
              const el = scrollDemoRef.current;
              if (!el) return;
              el.scrollTo({ top: el.scrollTop < 12 ? 36 : 0, behavior: 'smooth' });
            }}
            className="px-2 py-1 rounded-md bg-[#F5F3FF] text-[#6557E8] text-[9.5px] font-medium shrink-0"
          >
            Jump
          </button>
        </div>
      );
    }

    // back-to-top
    return (
      <div className="h-full w-full flex items-center justify-center">
        <motion.button
          key={bttPulse}
          type="button"
          onClick={() => setBttPulse((n) => n + 1)}
          initial={{ y: 4 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.2 }}
          className="px-3 py-1.5 rounded-full bg-[#1A1C1E] text-white text-[10.5px] font-medium inline-flex items-center gap-1 shadow-sm"
        >
          <ArrowUp size={11} /> Top
        </motion.button>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Custom Transition Curve Builder */}
      <div className="rounded-2xl bg-white border border-[#EAEAE6] p-5 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-5 items-center">
        <div className="rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] p-2.5 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-36 h-36" role="img" aria-label="Custom cubic-bezier easing curve graph">
            <rect x="14" y="14" width="72" height="72" fill="#FFFFFF" stroke="#EAEAE6" strokeWidth="1" />
            <line x1={p0.x} y1={p0.y} x2={p3.x} y2={p3.y} stroke="#EAEAE6" strokeDasharray="3 3" strokeWidth="1" />
            <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#B7ACFF" strokeWidth="1.2" />
            <line x1={p3.x} y1={p3.y} x2={p2.x} y2={p2.y} stroke="#B7ACFF" strokeWidth="1.2" />
            <path
              d={`M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`}
              fill="none"
              stroke="#6557E8"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx={p1.x} cy={p1.y} r="3.5" fill="#6557E8" />
            <circle cx={p2.x} cy={p2.y} r="3.5" fill="#7667F8" />
          </svg>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                Custom Transition Curve Builder
              </h2>
              <p className="text-[11px] font-mono text-[#6557E8] mt-0.5">
                {motionConfig.easingCurve} · {motionConfig.durationMs}ms
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {CURVE_PRESETS.map((cp) => (
                <button
                  key={cp.label}
                  type="button"
                  onClick={() => setBezier(cp.bezier)}
                  className="h-7 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] hover:border-[#6557E8] text-[10.5px] font-medium text-[#1A1C1E]"
                >
                  {cp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(
              [
                ['x1', 0, 0, 1],
                ['y1', 1, -0.5, 1.5],
                ['x2', 2, 0, 1],
                ['y2', 3, -0.5, 1.5],
              ] as const
            ).map(([label, idx, min, max]) => (
              <div key={label}>
                <div className="flex justify-between text-[10.5px] font-mono text-[#5A5E63] mb-1">
                  <span>{label}</span>
                  <span>{bezier[idx].toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={0.02}
                  value={bezier[idx]}
                  onChange={(e) => {
                    const next = [...bezier] as [number, number, number, number];
                    next[idx] = Number(e.target.value);
                    setBezier(next);
                  }}
                  className="studio-range w-full"
                />
              </div>
            ))}
          </div>

          {/* Live Test Track */}
          <div className="flex items-center gap-3 pt-1">
            <div className="flex-1 h-8 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] px-2 flex items-center overflow-hidden">
              <motion.span
                key={ballKey}
                initial={{ x: 0 }}
                animate={{ x: 220 }}
                transition={{
                  duration: Math.max(0.05, motionConfig.durationMs / 1000),
                  ease: bezier,
                }}
                className="w-5 h-5 rounded-full bg-[#6557E8] shadow-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => setBallKey((k) => k + 1)}
              className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1A1C1E] hover:bg-[#26293A] text-white text-[11px] font-medium shrink-0"
            >
              <Play size={10} fill="currentColor" /> Play Curve
            </button>
          </div>
        </div>
      </div>

      {/* 10 Named Signature Animations */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-semibold text-[#1A1C1E]">
            10 Named Signature Animations ({selectedIds.length}/10 enabled)
          </h2>
          <p className="text-[11.5px] text-[#5A5E63]">
            Interact directly with each preview stage. Enabled animation names compile directly into Section 9 of your prompt.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAllSignatures(RECOMMENDED_IDS)}
            className="h-7 px-2.5 rounded-lg border border-[#EAEAE6] bg-white hover:bg-[#F9F9F8] text-[11px] font-medium text-[#1A1C1E]"
          >
            Recommended 5
          </button>
          <button
            type="button"
            onClick={() => setAllSignatures(SIGNATURE_ANIMATIONS.map((a) => a.id))}
            className="h-7 px-2.5 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-white text-[11px] font-medium"
          >
            Enable All 10
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {SIGNATURE_ANIMATIONS.map((anim) => {
          const enabled = selectedIds.includes(anim.id);
          return (
            <div
              key={anim.id}
              className={`rounded-2xl bg-white border overflow-hidden flex flex-col transition-all ${
                enabled ? 'border-[#6557E8]/55 ring-1 ring-[#6557E8]/15' : 'border-[#EAEAE6] opacity-85'
              }`}
            >
              <div className="h-[74px] bg-[#F9F9F8] border-b border-[#EAEAE6] overflow-hidden">
                {renderDemoStage(anim.id)}
              </div>
              <div className="p-3 flex flex-col gap-1 flex-1">
                <label className="flex items-start justify-between gap-2 cursor-pointer">
                  <span className="text-[11.5px] font-semibold text-[#1A1C1E] leading-snug">
                    <span className="font-mono text-[10px] text-[#8B8F96] mr-1">
                      {String(anim.number).padStart(2, '0')}
                    </span>
                    {anim.name}
                  </span>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => toggleSignature(anim.id)}
                    className="accent-[#6557E8] w-3.5 h-3.5 shrink-0 mt-0.5"
                  />
                </label>
                <p className="text-[10.5px] text-[#5A5E63] leading-snug">{anim.tagline}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
