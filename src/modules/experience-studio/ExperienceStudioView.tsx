import React, { useMemo, useState } from 'react';
import { Check, Wrench } from 'lucide-react';
import {
  INTERACTION_STATE_MODEL,
  NIELSEN_HEURISTICS,
} from '@/modules/architecture-engine';
import { resolveDesignContext } from '@/modules/context-resolver';
import { evaluateHciPrinciples } from '@/modules/hci-evaluator';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import { MotionLabPanel } from './MotionLabPanel';
import { JourneyMapperPanel } from './JourneyMapperPanel';

type ExpTab = 'hci' | 'motion' | 'journey' | 'heuristics' | 'policies';

export const ExperienceStudioView: React.FC = () => {
  const project = useActiveProject();
  const updateExperienceConfig = useStudioStore((s) => s.updateExperienceConfig);
  const applyQuickFix = useStudioStore((s) => s.applyQuickFix);
  const [tab, setTab] = useState<ExpTab>('hci');

  const hciReport = useMemo(() => {
    if (!project) return null;
    return evaluateHciPrinciples(resolveDesignContext(project));
  }, [project]);

  if (!project || !hciReport) return null;

  const exp = project.experienceConfig;

  const toggleHeuristic = (id: string) => {
    const exists = exp.enabledHeuristics.includes(id);
    const next = exists
      ? exp.enabledHeuristics.filter((h) => h !== id)
      : [...exp.enabledHeuristics, id];
    updateExperienceConfig({ enabledHeuristics: next });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-5 pb-3 border-b border-black/[0.07] bg-white/80 shrink-0">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-3">
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#6557E8] mb-0.5">
              02 · Experience Studio
            </div>
            <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[#171923]">
              HCI, Usability &amp; Interaction Intelligence
            </h1>
            <p className="text-[12px] text-[#515466]">
              Configure cognitive ergonomics, Nielsen’s 10 heuristics, accessibility targets, and the component state model.
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#F7F8FC] border border-black/[0.07] flex items-center gap-3">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#818597]">
                Live HCI Score
              </div>
              <div className="text-[14px] font-semibold text-[#171923] vp-tabular">
                {hciReport.overallScore}/100 · {hciReport.grade}
              </div>
            </div>
            <div className="w-20 h-2 rounded-full bg-black/[0.09] overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  hciReport.overallScore >= 85
                    ? 'bg-emerald-600'
                    : hciReport.overallScore >= 65
                      ? 'bg-amber-500'
                      : 'bg-red-600'
                }`}
                style={{ width: `${hciReport.overallScore}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              ['hci', `9 HCI Laws`],
              ['motion', `Motion Lab (${exp.motionConfig.enabledPatterns.length})`],
              ['journey', `User Journey (${exp.journeySteps.length})`],
              ['heuristics', `Nielsen’s 10 (${exp.enabledHeuristics.length}/10)`],
              ['policies', 'Policies & States'],
            ] as Array<[ExpTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] transition-colors ${
                tab === id
                  ? 'bg-[#171923] text-white font-medium'
                  : 'text-[#515466] bg-black/[0.04] hover:bg-black/[0.08]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto studio-scrollbar p-6">
        <div className="max-w-[1060px] mx-auto pb-6">
          {tab === 'hci' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {hciReport.criteria.map((crit) => {
                const badgeCls =
                  crit.status === 'pass'
                    ? 'bg-emerald-500/12 text-emerald-800'
                    : crit.status === 'caution'
                      ? 'bg-amber-500/15 text-amber-900'
                      : 'bg-red-500/12 text-red-800';
                return (
                  <div
                    key={crit.id}
                    className="p-4 rounded-2xl bg-white border border-black/[0.08] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="text-[14px] font-semibold text-[#171923]">
                            {crit.lawName}
                          </h2>
                          <div className="text-[11px] font-mono text-[#818597] mt-0.5">
                            {crit.metricLabel}
                          </div>
                        </div>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full vp-tabular ${badgeCls}`}>
                          {crit.score}/100
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#171923]/85 mt-2.5 leading-relaxed">
                        {crit.summary}
                      </p>
                      <p className="text-[11.5px] text-[#818597] mt-1.5 leading-snug">
                        Guidance: {crit.recommendation}
                      </p>
                    </div>

                    {crit.status !== 'pass' && (
                      <button
                        type="button"
                        onClick={() =>
                          applyQuickFix({
                            id: `hci-${crit.id}`,
                            severity: 'info',
                            category: 'hci',
                            title: crit.lawName,
                            description: crit.summary,
                            suggestion: crit.recommendation,
                            targetSection: crit.targetSection,
                            targetCategory: crit.targetCategory,
                            quickFixVariantId: crit.quickFixVariantId,
                          })
                        }
                        className="self-start inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-[#F7F8FC] hover:bg-[#6557E8] hover:text-white text-[11.5px] font-medium text-[#171923] transition-colors"
                      >
                        <Wrench size={11.5} />
                        {crit.quickFixVariantId ? 'Apply Recommended Fix' : 'Open to Refine'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'motion' && <MotionLabPanel />}

          {tab === 'journey' && <JourneyMapperPanel />}

          {tab === 'heuristics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {NIELSEN_HEURISTICS.map((h) => {
                const enabled = exp.enabledHeuristics.includes(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHeuristic(h.id)}
                    className={`text-left p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                      enabled
                        ? 'bg-white border-[#6557E8]/45 ring-1 ring-[#6557E8]/10'
                        : 'bg-[#FAFAFC] border-black/[0.07] opacity-75'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-mono shrink-0 ${
                        enabled
                          ? 'bg-[#6557E8] text-white'
                          : 'bg-black/[0.08] text-[#515466]'
                      }`}
                    >
                      {enabled ? <Check size={12} /> : h.number}
                    </span>
                    <div>
                      <div className="text-[13px] font-semibold text-[#171923]">
                        {h.number}. {h.title}
                      </div>
                      <p className="text-[11.5px] text-[#515466] mt-1 leading-relaxed">
                        {h.directive}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'policies' && (
            <div className="flex flex-col gap-5">
              <div className="rounded-2xl bg-white border border-black/[0.08] p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[12px] font-medium text-[#515466] mb-1.5">
                    WCAG 2.2 Baseline Target
                  </label>
                  <div className="grid grid-cols-2 p-0.5 rounded-lg bg-black/[0.05]">
                    {(['AA', 'AAA'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => updateExperienceConfig({ wcagTarget: level })}
                        className={`py-1.5 text-[12px] rounded-md ${
                          exp.wcagTarget === level
                            ? 'bg-white font-semibold text-[#171923] shadow-xs'
                            : 'text-[#515466]'
                        }`}
                      >
                        WCAG 2.2 {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[12px] mb-1.5">
                    <span className="font-medium text-[#515466]">Doherty Feedback Threshold</span>
                    <span className="font-mono vp-tabular text-[#171923]">{exp.dohertyFeedbackMs}ms</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={400}
                    step={10}
                    value={exp.dohertyFeedbackMs}
                    onChange={(e) =>
                      updateExperienceConfig({ dohertyFeedbackMs: Number(e.target.value) })
                    }
                    className="studio-range w-full"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#515466] mb-1.5">
                    Progressive Disclosure
                  </label>
                  <select
                    value={exp.progressiveDisclosure}
                    onChange={(e) =>
                      updateExperienceConfig({
                        progressiveDisclosure: e.target.value as 'strict' | 'balanced' | 'open',
                      })
                    }
                    className="w-full h-9 px-2.5 text-[12.5px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                  >
                    <option value="strict">Strict — Minimal surface, reveal on demand</option>
                    <option value="balanced">Balanced — Core actions visible, extras tucked</option>
                    <option value="open">Open — Power-user visibility upfront</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#515466] mb-1.5">
                    Destructive Action Confirmation
                  </label>
                  <select
                    value={exp.destructiveConfirmation}
                    onChange={(e) =>
                      updateExperienceConfig({
                        destructiveConfirmation: e.target.value as 'always' | 'high-risk' | 'undo-only',
                      })
                    }
                    className="w-full h-9 px-2.5 text-[12.5px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg"
                  >
                    <option value="always">Always require confirmation dialog</option>
                    <option value="high-risk">Confirm irreversible / high-risk deletes</option>
                    <option value="undo-only">Optimistic delete with Undo toast</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[12px] font-medium text-[#515466] mb-1.5">
                    Primary User Journey
                  </label>
                  <textarea
                    rows={2}
                    value={exp.primaryUserJourney}
                    onChange={(e) => updateExperienceConfig({ primaryUserJourney: e.target.value })}
                    className="w-full px-3 py-2 text-[12.5px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg resize-none"
                  />
                </div>
              </div>

              {/* 14-State Component Model */}
              <div className="rounded-2xl bg-white border border-black/[0.08] p-5">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div>
                    <h2 className="text-[13.5px] font-semibold text-[#171923]">
                      14-State Interactive Component Model
                    </h2>
                    <p className="text-[11.5px] text-[#818597] mt-0.5">
                      Instruct AI coding tools to handle every interactive, async, and resilient edge state.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={exp.enforceFullStateModel}
                    onClick={() =>
                      updateExperienceConfig({ enforceFullStateModel: !exp.enforceFullStateModel })
                    }
                    className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                      exp.enforceFullStateModel ? 'bg-[#6557E8] justify-end' : 'bg-black/[0.16] justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {INTERACTION_STATE_MODEL.map((state) => (
                    <span
                      key={state}
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-full border ${
                        exp.enforceFullStateModel
                          ? 'bg-[#F7F8FC] border-black/[0.08] text-[#171923]'
                          : 'bg-transparent border-dashed border-black/[0.1] text-[#818597]'
                      }`}
                    >
                      {state}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
