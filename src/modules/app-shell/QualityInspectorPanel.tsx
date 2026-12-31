import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { ProjectQualityReport } from '@/modules/validation-engine/inspector';
import type { ValidationIssue } from '@/types/schema';
import { useStudioStore } from '@/store/useStudioStore';

interface QualityInspectorPanelProps {
  report: ProjectQualityReport;
}

const STATUS_META = {
  ready: {
    dot: 'bg-[#2F7A5D]',
    badge: 'bg-[#2F7A5D]/12 text-[#2F7A5D]',
    label: 'Ready',
  },
  attention: {
    dot: 'bg-[#A96812]',
    badge: 'bg-amber-500/12 text-[#A96812]',
    label: 'Attention',
  },
  missing: {
    dot: 'bg-[#C33D4D]',
    badge: 'bg-red-500/12 text-[#C33D4D]',
    label: 'Missing',
  },
} as const;

export const QualityInspectorPanel: React.FC<QualityInspectorPanelProps> = ({ report }) => {
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const setActiveComponentCategory = useStudioStore((s) => s.setActiveComponentCategory);
  const applyQuickFix = useStudioStore((s) => s.applyQuickFix);

  const ringStroke =
    report.readinessScore >= 82
      ? '#2F7A5D'
      : report.readinessScore >= 55
        ? '#A96812'
        : '#C33D4D';

  const handleDimensionAction = (dim: ProjectQualityReport['dimensions'][number]) => {
    if (dim.quickFixVariantId) {
      applyQuickFix({
        id: `inspector-${dim.id}`,
        severity: dim.status === 'missing' ? 'error' : 'warning',
        category: 'missing',
        title: dim.label,
        description: dim.summary,
        suggestion: dim.fixLabel,
        targetSection: dim.targetSection,
        targetCategory: dim.targetCategory,
        quickFixVariantId: dim.quickFixVariantId,
      });
      return;
    }
    if (dim.targetCategory && dim.targetCategory !== 'navigation') {
      setActiveComponentCategory(dim.targetCategory);
    }
    setActiveSection(dim.targetSection);
  };

  const handleIssueJump = (issue: ValidationIssue) => {
    if (issue.quickFixVariantId) {
      applyQuickFix(issue);
      return;
    }
    if (issue.targetCategory && issue.targetCategory !== 'navigation') {
      setActiveComponentCategory(issue.targetCategory);
    }
    if (issue.targetSection) {
      setActiveSection(issue.targetSection);
    }
  };

  return (
    <div className="p-6 max-w-[980px] mx-auto flex flex-col gap-5">
      {/* Readiness Hero Card */}
      <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 shrink-0">
            <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90" aria-hidden="true">
              <circle cx="40" cy="40" r="32" fill="none" stroke="#EAEAE6" strokeWidth="7" />
              <circle
                cx="40"
                cy="40"
                r="32"
                fill="none"
                stroke={ringStroke}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={`${Math.round((report.readinessScore / 100) * 201)} 201`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[18px] font-semibold text-[#1A1C1E] vp-tabular">
                {report.readinessScore}%
              </span>
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6557E8]">
              <ShieldCheck size={12} />
              Project Quality Inspector
            </div>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#1A1C1E] mt-0.5">
              {report.grade}
            </h2>
            <p className="text-[12px] text-[#5A5E63] mt-0.5 max-w-md">
              Illustrative readiness score across 6 engineering &amp; design dimensions — highlights what was forgotten before AI handoff.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 self-start sm:self-center">
          <span className="px-3 py-1 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] text-[11.5px] font-medium text-[#1A1C1E] vp-tabular">
            {report.dimensions.filter((d) => d.status === 'ready').length}/6 ready
          </span>
          <span
            className={`px-3 py-1 rounded-full text-[11.5px] font-medium vp-tabular ${
              report.conflicts.length > 0
                ? 'bg-amber-500/12 text-[#A96812]'
                : 'bg-[#2F7A5D]/12 text-[#2F7A5D]'
            }`}
          >
            {report.conflicts.length} conflict{report.conflicts.length === 1 ? '' : 's'}
          </span>
        </div>
      </section>

      {/* 6 Dimensions Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {report.dimensions.map((dim) => {
          const meta = STATUS_META[dim.status];
          return (
            <div
              key={dim.id}
              className="rounded-2xl bg-white border border-[#EAEAE6] p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1A1C1E]">
                    <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                    {dim.label}
                  </span>
                  <span className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full vp-tabular ${meta.badge}`}>
                    {dim.score}%
                  </span>
                </div>
                <p className="text-[11.5px] text-[#5A5E63] leading-relaxed">{dim.summary}</p>
              </div>

              <button
                type="button"
                onClick={() => handleDimensionAction(dim)}
                className="self-start inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#6557E8] hover:text-[#5144CB] transition-colors"
              >
                {dim.quickFixVariantId ? <Wrench size={12} /> : <ArrowRight size={12} />}
                {dim.fixLabel}
              </button>
            </div>
          );
        })}
      </section>

      {/* Architectural Conflicts & Forgotten Decisions */}
      <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-semibold text-[#1A1C1E]">
            Conflicts &amp; Forgotten Decisions ({report.topGaps.length})
          </h3>
          <span className="text-[11px] text-[#8B8F96]">Resolve here before initializing your repo</span>
        </div>

        {report.topGaps.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#2F7A5D]/[0.06] border border-[#2F7A5D]/20 flex items-center gap-2.5 text-[12.5px] text-[#2F7A5D] font-medium">
            <CheckCircle2 size={16} />
            All core design, navigation, state, compliance, and blueprint checks are clean.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {report.topGaps.map((issue) => (
              <div
                key={issue.id}
                className="p-3.5 rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {issue.severity === 'error' ? (
                    <AlertCircle size={15} className="text-[#C33D4D] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={15} className="text-[#A96812] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[#1A1C1E] flex flex-wrap items-center gap-2">
                      <span>{issue.title}</span>
                      <span className="text-[9.5px] uppercase font-semibold px-1.5 py-0.5 rounded-full bg-white border border-[#EAEAE6] text-[#5A5E63]">
                        {issue.category}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#5A5E63] mt-0.5">{issue.suggestion}</p>
                  </div>
                </div>

                {(issue.quickFixVariantId || issue.targetSection) && (
                  <button
                    type="button"
                    onClick={() => handleIssueJump(issue)}
                    className="h-7.5 px-3 rounded-full bg-white border border-[#EAEAE6] hover:border-[#6557E8]/40 text-[11px] font-semibold text-[#6557E8] inline-flex items-center gap-1 shrink-0 self-start sm:self-center"
                  >
                    {issue.quickFixVariantId ? (
                      <>
                        <Wrench size={11} /> Auto-fix
                      </>
                    ) : (
                      <>
                        Review <ArrowRight size={11} />
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
