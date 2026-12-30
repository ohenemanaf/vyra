import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play } from 'lucide-react';
import { MOTION_PATTERNS } from '@/modules/architecture-engine';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { AppleMaterialTreatment, MotionConfig, MotionPatternId } from '@/types/schema';
import { SignatureAnimationsLab } from './SignatureAnimationsLab';

const MOTION_PRESETS: Array<{
  id: MotionConfig['preset'];
  label: string;
  durationMs: number;
  easingCurve: string;
}> = [
  { id: 'snappy', label: 'Snappy', durationMs: 140, easingCurve: 'cubic-bezier(0.2, 0, 0, 1)' },
  { id: 'apple-fluid', label: 'Apple Fluid', durationMs: 220, easingCurve: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  { id: 'gentle-editorial', label: 'Gentle Editorial', durationMs: 320, easingCurve: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  { id: 'instant', label: 'Instant', durationMs: 0, easingCurve: 'linear' },
];

export const MotionLabPanel: React.FC = () => {
  const project = useActiveProject();
  const updateExperienceConfig = useStudioStore((s) => s.updateExperienceConfig);
  const [replayKeys, setReplayKeys] = useState<Record<string, number>>({});

  if (!project) return null;

  const { motionConfig, materialTreatment } = project.experienceConfig;

  const replay = (id: string) => {
    setReplayKeys((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const togglePattern = (id: MotionPatternId) => {
    const exists = motionConfig.enabledPatterns.includes(id);
    const next = exists
      ? motionConfig.enabledPatterns.filter((p) => p !== id)
      : [...motionConfig.enabledPatterns, id];
    updateExperienceConfig({
      motionConfig: { ...motionConfig, enabledPatterns: next },
    });
  };

  const renderPreview = (id: MotionPatternId, key: number) => {
    const dur = Math.max(0.01, motionConfig.durationMs / 1000);
    const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

    if (id === 'fade') {
      return (
        <motion.div
          key={key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: dur, ease }}
          className="h-7 w-20 rounded-lg bg-[#6557E8]"
        />
      );
    }
    if (id === 'slide') {
      return (
        <motion.div
          key={key}
          initial={{ x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: dur, ease }}
          className="h-7 w-20 rounded-lg bg-[#171923]"
        />
      );
    }
    if (id === 'scale') {
      return (
        <motion.div
          key={key}
          initial={{ scale: 0.72, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: dur, ease }}
          className="h-8 w-8 rounded-xl bg-[#6557E8]"
        />
      );
    }
    if (id === 'spring') {
      return (
        <motion.div
          key={key}
          initial={{ x: -28 }}
          animate={{ x: 28 }}
          transition={{ type: 'spring', stiffness: 380, damping: 24 }}
          className="h-6 w-6 rounded-full bg-[#6557E8] shadow-sm"
        />
      );
    }
    if (id === 'stagger') {
      return (
        <div key={key} className="flex items-center gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: dur, delay: i * 0.055, ease }}
              className="w-4 h-7 rounded bg-[#6557E8]/80"
            />
          ))}
        </div>
      );
    }
    if (id === 'expand') {
      return (
        <motion.div
          key={key}
          initial={{ height: 10, opacity: 0.5 }}
          animate={{ height: 36, opacity: 1 }}
          transition={{ duration: dur, ease }}
          className="w-28 rounded-lg bg-white border border-black/[0.12] shadow-xs"
        />
      );
    }
    if (id === 'skeleton-morph') {
      return (
        <motion.div
          key={key}
          initial={{ opacity: 0.35 }}
          animate={{ opacity: [0.35, 0.9, 1] }}
          transition={{ duration: Math.max(0.4, dur * 2) }}
          className="w-28 flex flex-col gap-1.5"
        >
          <span className="h-2.5 w-3/4 rounded bg-black/[0.15]" />
          <span className="h-2 w-full rounded bg-[#6557E8]/40" />
        </motion.div>
      );
    }
    // shared-element
    return (
      <div key={key} className="relative flex items-center p-1 rounded-full bg-black/[0.06] w-32 justify-between">
        <motion.span
          initial={{ x: 0 }}
          animate={{ x: 56 }}
          transition={{ duration: dur, ease }}
          className="absolute left-1 w-14 h-5 rounded-full bg-white shadow-xs"
        />
        <span className="relative z-10 w-14 text-center text-[9.5px] font-medium text-[#515466]">A</span>
        <span className="relative z-10 w-14 text-center text-[9.5px] font-medium text-[#171923]">B</span>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Global Motion Timing */}
      <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="text-[12.5px] font-semibold text-[#171923]">Motion Timing Preset</div>
          <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
            {MOTION_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  updateExperienceConfig({
                    motionConfig: {
                      ...motionConfig,
                      preset: p.id,
                      durationMs: p.durationMs,
                      easingCurve: p.easingCurve,
                    },
                  })
                }
                className={`px-3 py-1 rounded-md transition-all ${
                  motionConfig.preset === p.id
                    ? 'bg-white text-[#171923] font-medium shadow-xs'
                    : 'text-[#515466]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="w-60">
          <div className="flex justify-between text-[11.5px] mb-1">
            <span className="text-[#515466] font-medium">Base Duration</span>
            <span className="font-mono vp-tabular text-[#171923]">{motionConfig.durationMs}ms</span>
          </div>
          <input
            type="range"
            min={0}
            max={450}
            step={10}
            value={motionConfig.durationMs}
            onChange={(e) =>
              updateExperienceConfig({
                motionConfig: { ...motionConfig, durationMs: Number(e.target.value) },
              })
            }
            className="studio-range w-full"
          />
          <div className="text-[10px] font-mono text-[#818597] mt-1 truncate">
            {motionConfig.easingCurve}
          </div>
        </div>
      </div>

      {/* 8 Interactive Motion Pattern Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {MOTION_PATTERNS.map((pat) => {
          const enabled = motionConfig.enabledPatterns.includes(pat.id);
          return (
            <div
              key={pat.id}
              className={`rounded-2xl bg-white border overflow-hidden flex flex-col transition-all ${
                enabled ? 'border-[#6557E8]/45' : 'border-black/[0.08] opacity-80'
              }`}
            >
              <div className="h-[74px] bg-[#F7F8FC] border-b border-black/[0.06] flex items-center justify-center relative">
                {renderPreview(pat.id, replayKeys[pat.id] ?? 0)}
                <button
                  type="button"
                  onClick={() => replay(pat.id)}
                  title={`Replay ${pat.name}`}
                  aria-label={`Replay ${pat.name}`}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white border border-black/[0.1] flex items-center justify-center text-[#515466] hover:text-[#6557E8]"
                >
                  <Play size={10} fill="currentColor" />
                </button>
              </div>
              <div className="p-3 flex flex-col gap-1.5 flex-1">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-[12.5px] font-semibold text-[#171923]">{pat.name}</span>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => togglePattern(pat.id)}
                    className="accent-[#6557E8] w-3.5 h-3.5"
                  />
                </label>
                <p className="text-[11px] text-[#515466] leading-snug">{pat.description}</p>
                <span className="text-[10px] text-[#818597] mt-auto">{pat.useCase}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Signature 10 Named Animations & Transition Curve Builder */}
      <SignatureAnimationsLab />

      {/* Apple Material & Depth Treatment */}
      <div className="rounded-2xl bg-white border border-black/[0.08] p-5 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 items-center">
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-[13.5px] font-semibold text-[#171923]">
              Apple-Inspired Materials &amp; Depth
            </h2>
            <p className="text-[11.5px] text-[#818597] mt-0.5">
              Restrained surface layering and translucency tokens compiled into Design Direction.
            </p>
          </div>
          <div className="grid grid-cols-3 p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
            {(
              [
                ['opaque-crisp', 'Opaque Crisp'],
                ['subtle-translucent', 'Translucent'],
                ['layered-depth', 'Layered Depth'],
              ] as Array<[AppleMaterialTreatment['surfaceMaterial'], string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  updateExperienceConfig({
                    materialTreatment: { ...materialTreatment, surfaceMaterial: id },
                  })
                }
                className={`py-1.5 rounded-md ${
                  materialTreatment.surfaceMaterial === id
                    ? 'bg-white text-[#171923] font-medium shadow-xs'
                    : 'text-[#515466]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <div className="w-48">
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-[#515466]">Backdrop Blur</span>
                <span className="font-mono vp-tabular">{materialTreatment.backdropBlurPx}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={24}
                step={2}
                value={materialTreatment.backdropBlurPx}
                onChange={(e) =>
                  updateExperienceConfig({
                    materialTreatment: {
                      ...materialTreatment,
                      backdropBlurPx: Number(e.target.value),
                    },
                  })
                }
                className="studio-range w-full"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-[12px] text-[#171923] cursor-pointer">
              <input
                type="checkbox"
                checked={materialTreatment.hairlineBorders}
                onChange={(e) =>
                  updateExperienceConfig({
                    materialTreatment: {
                      ...materialTreatment,
                      hairlineBorders: e.target.checked,
                    },
                  })
                }
                className="accent-[#6557E8]"
              />
              Hairline Borders
            </label>
            <label className="inline-flex items-center gap-2 text-[12px] text-[#171923] cursor-pointer">
              <input
                type="checkbox"
                checked={materialTreatment.depthAwareModals}
                onChange={(e) =>
                  updateExperienceConfig({
                    materialTreatment: {
                      ...materialTreatment,
                      depthAwareModals: e.target.checked,
                    },
                  })
                }
                className="accent-[#6557E8]"
              />
              Depth-Aware Overlays
            </label>
          </div>
        </div>

        {/* Live Material Swatch */}
        <div className="relative h-32 rounded-2xl overflow-hidden border border-black/[0.08] bg-[#E8ECF2] flex items-center justify-center p-4">
          <div className="w-16 h-16 rounded-full bg-[#6557E8]/45 absolute left-6 top-3" />
          <div className="w-20 h-20 rounded-full bg-[#171923]/18 absolute right-8 bottom-2" />
          <div
            className="relative z-10 w-full h-full rounded-xl p-3 flex flex-col justify-between"
            style={{
              background:
                materialTreatment.surfaceMaterial === 'opaque-crisp'
                  ? '#FFFFFF'
                  : materialTreatment.surfaceMaterial === 'subtle-translucent'
                    ? 'rgba(255,255,255,0.74)'
                    : 'rgba(255,255,255,0.62)',
              backdropFilter:
                materialTreatment.surfaceMaterial === 'opaque-crisp'
                  ? 'none'
                  : `blur(${materialTreatment.backdropBlurPx}px)`,
              border: materialTreatment.hairlineBorders
                ? '1px solid rgba(0,0,0,0.09)'
                : '1px solid transparent',
              boxShadow: materialTreatment.depthAwareModals
                ? '0 10px 28px rgba(0,0,0,0.08)'
                : 'none',
            }}
          >
            <span className="text-[11px] font-semibold text-[#171923] capitalize">
              {materialTreatment.surfaceMaterial.replace('-', ' ')}
            </span>
            <span className="text-[10.5px] font-mono text-[#515466]">
              blur({materialTreatment.backdropBlurPx}px) · {materialTreatment.hairlineBorders ? '1px hairline' : 'borderless'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
