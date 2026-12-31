import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Copy,
  Download,
  Edit3,
  FileCode2,
  Info,
  ListChecks,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import {
  compileAssistantAdapter,
  generateTaskList,
  type AssistantExportTarget,
} from '@/modules/prompt-compiler/assistants';
import { buildThreeStagePlaybook } from '@/modules/prompt-compiler/playbook';
import { computeLineDiff } from '@/modules/prompt-compiler/diff';
import { evaluateReadinessChecklist } from '@/modules/prompt-compiler/readinessChecklist';
import {
  copyToClipboard,
  downloadMarkdown,
  downloadNamedFile,
  downloadPlainText,
} from '@/modules/export-utils';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import type { PromptOutputFormat } from '@/types/schema';
import { ProjectContextBuilder } from './ProjectContextBuilder';
import { ReadinessChecklistModal } from './ReadinessChecklistModal';
import { QualityInspectorPanel } from './QualityInspectorPanel';
import { inspectProjectQuality } from '@/modules/validation-engine/inspector';

const FORMAT_GROUPS: Array<{
  label: string;
  options: Array<{ id: PromptOutputFormat; label: string }>;
}> = [
  {
    label: 'Master',
    options: [{ id: 'master', label: 'Master Spec (13 Parts)' }],
  },
  {
    label: 'Build',
    options: [
      { id: 'frontend', label: 'Frontend Prompt' },
      { id: 'backend', label: 'Backend Prompt' },
      { id: 'ui-component', label: 'UI Component (7-Layer)' },
      { id: 'design-system', label: 'Design System' },
      { id: 'feature', label: 'Feature-Specific Brief' },
    ],
  },
  {
    label: 'Architecture & Data',
    options: [
      { id: 'architecture', label: 'System Architecture' },
      { id: 'database', label: 'Database Schema (SQL)' },
      { id: 'api', label: 'API Contracts' },
    ],
  },
  {
    label: 'Quality & Workflow',
    options: [
      { id: 'testing', label: 'Testing Plan' },
      { id: 'debugging', label: 'Debugging Protocol' },
      { id: 'refactoring', label: 'Refactoring Guide' },
      { id: 'deployment', label: 'Deployment Checklist' },
      { id: 'documentation', label: 'Documentation Outline' },
      { id: 'code-review', label: 'Code Review Rubric' },
      { id: 'production-hardening', label: 'Production Hardening (18-Pt + Legal)' },
    ],
  },
];

export const PromptOutputView: React.FC = () => {
  const project = useActiveProject();
  const promptHistory = useStudioStore((s) => s.promptHistory);
  const applyQuickFix = useStudioStore((s) => s.applyQuickFix);
  const setCustomPromptOverride = useStudioStore((s) => s.setCustomPromptOverride);
  const savePromptSnapshot = useStudioStore((s) => s.savePromptSnapshot);
  const showToast = useStudioStore((s) => s.showToast);

  const [format, setFormat] = useState<PromptOutputFormat>('master');
  const [viewMode, setViewMode] = useState<'inspector' | 'structured' | 'markdown' | 'edit' | 'context' | 'playbook' | 'tasks' | 'diff'>('structured');
  const [sidebarTab, setSidebarTab] = useState<'sections' | 'hci' | 'validation' | 'deps'>('hci');
  const [diffBaseId, setDiffBaseId] = useState<string>('');
  const [showChecklist, setShowChecklist] = useState(false);
  const [showBundleMenu, setShowBundleMenu] = useState(false);
  const bundleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showBundleMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (bundleRef.current && !bundleRef.current.contains(e.target as Node)) {
        setShowBundleMenu(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowBundleMenu(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showBundleMenu]);

  const compiled = useMemo(() => {
    if (!project) return null;
    return compileDevelopmentPrompt(project, format);
  }, [format, project]);

  const checklist = useMemo(() => {
    if (!project) return null;
    return evaluateReadinessChecklist(project);
  }, [project]);

  const qualityReport = useMemo(() => {
    if (!project) return null;
    return inspectProjectQuality(project);
  }, [project]);

  const tasks = useMemo(() => {
    if (!project || viewMode !== 'tasks') return [];
    return generateTaskList(project);
  }, [project, viewMode]);

  const playbookStages = useMemo(() => {
    if (!project || viewMode !== 'playbook') return [];
    return buildThreeStagePlaybook(project);
  }, [project, viewMode]);

  const diffResult = useMemo(() => {
    if (!compiled || viewMode !== 'diff') return null;
    const baseSnap =
      promptHistory.find((h) => h.id === diffBaseId) ?? promptHistory[0] ?? null;
    if (!baseSnap) return null;
    return {
      baseTitle: baseSnap.title,
      result: computeLineDiff(baseSnap.markdownContent, compiled.fullMarkdown),
    };
  }, [compiled, diffBaseId, promptHistory, viewMode]);

  if (!project || !compiled) return null;

  const isManuallyEdited = format === 'master' && project.customPromptOverride !== null;
  const activeMarkdown = isManuallyEdited
    ? project.customPromptOverride!
    : compiled.fullMarkdown;
  const errorCount = compiled.validationIssues.filter((i) => i.severity === 'error').length;
  const warningCount = compiled.validationIssues.filter((i) => i.severity === 'warning').length;
  const missingDepsCount = compiled.dependencies.filter((d) => d.status === 'missing').length;

  const handleCopy = async () => {
    const ok = await copyToClipboard(activeMarkdown);
    showToast(ok ? 'Prompt copied to clipboard' : 'Clipboard copy failed');
  };

  const handleAssistantExport = async (
    target: AssistantExportTarget,
    action: 'copy' | 'download',
  ) => {
    const bundle = compileAssistantAdapter(project, target);
    setShowBundleMenu(false);
    if (action === 'copy') {
      const ok = await copyToClipboard(bundle.content);
      showToast(ok ? `Copied ${bundle.filename}` : 'Clipboard copy failed');
      return;
    }
    const mime = bundle.filename.endsWith('.md') ? 'text/markdown' : 'text/plain';
    downloadNamedFile(bundle.filename, bundle.content, mime);
    showToast(`Downloaded ${bundle.filename}`);
  };

  const scrollToSection = (id: string) => {
    setViewMode('structured');
    setTimeout(() => {
      document.getElementById(`prompt-sec-${id}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 30);
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* Left Navigation / Validation / Dependencies Panel */}
      <aside className="w-[300px] shrink-0 border-r border-black/[0.08] bg-white flex flex-col overflow-hidden">
        <div className="p-2.5 border-b border-black/[0.07]">
          <div className="grid grid-cols-4 p-0.5 rounded-lg bg-black/[0.05] text-[10.5px]">
            <button
              type="button"
              onClick={() => setSidebarTab('hci')}
              className={`py-1 rounded-md transition-all vp-tabular ${
                sidebarTab === 'hci'
                  ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                  : 'text-[#5A5E63]'
              }`}
            >
              HCI {compiled.hciReport.overallScore}
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('sections')}
              className={`py-1 rounded-md transition-all ${
                sidebarTab === 'sections'
                  ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                  : 'text-[#5A5E63]'
              }`}
            >
              Parts ({compiled.sections.length})
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('validation')}
              className={`py-1 rounded-md transition-all ${
                sidebarTab === 'validation'
                  ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                  : 'text-[#5A5E63]'
              }`}
            >
              Audit ({errorCount + warningCount})
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('deps')}
              className={`py-1 rounded-md transition-all ${
                sidebarTab === 'deps'
                  ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                  : 'text-[#5A5E63]'
              }`}
            >
              Deps ({missingDepsCount})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto studio-scrollbar p-3">
          {sidebarTab === 'hci' && (
            <div className="flex flex-col gap-2.5">
              <div className="p-3.5 rounded-xl bg-[#FAFAFC] border border-black/[0.08]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                    HCI Score
                  </span>
                  <span className="text-[11px] font-semibold text-[#1A1C1E]">
                    {compiled.hciReport.grade}
                  </span>
                </div>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-[24px] font-semibold tracking-[-0.02em] text-[#1A1C1E] vp-tabular">
                    {compiled.hciReport.overallScore}
                  </span>
                  <span className="text-[12px] text-[#8B8F96]">/ 100</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/[0.08] mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      compiled.hciReport.overallScore >= 85
                        ? 'bg-emerald-600'
                        : compiled.hciReport.overallScore >= 65
                          ? 'bg-amber-500'
                          : 'bg-red-600'
                    }`}
                    style={{ width: `${compiled.hciReport.overallScore}%` }}
                  />
                </div>
              </div>

              {compiled.hciReport.criteria.map((crit) => {
                const badgeCls =
                  crit.status === 'pass'
                    ? 'bg-emerald-500/12 text-emerald-800'
                    : crit.status === 'caution'
                      ? 'bg-amber-500/15 text-amber-900'
                      : 'bg-red-500/12 text-red-800';
                return (
                  <div
                    key={crit.id}
                    className="p-3 rounded-xl bg-white border border-black/[0.07] text-[11.5px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1A1C1E]">{crit.lawName}</span>
                      <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-full vp-tabular ${badgeCls}`}>
                        {crit.score}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-mono text-[#8B8F96] mt-0.5">
                      {crit.metricLabel}
                    </div>
                    <p className="text-[#5A5E63] mt-1 leading-snug">{crit.summary}</p>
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
                        className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F9F9F8] hover:bg-black/[0.08] text-[10.5px] font-medium text-[#1A1C1E]"
                      >
                        <Wrench size={10} />
                        {crit.quickFixVariantId ? 'Auto-fix' : 'Review in Studio'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {sidebarTab === 'sections' && (
            <div className="flex flex-col gap-0.5">
              {compiled.sections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="text-left px-2.5 py-2 rounded-lg hover:bg-black/[0.04] flex items-center gap-2.5 text-[12px] text-[#1A1C1E] transition-colors"
                >
                  <span className="w-5 h-5 rounded-md bg-[#F9F9F8] text-[10.5px] font-mono text-[#5A5E63] flex items-center justify-center shrink-0">
                    {sec.number}
                  </span>
                  <span className="truncate">{sec.title}</span>
                </button>
              ))}
            </div>
          )}

          {sidebarTab === 'validation' && (
            <div className="flex flex-col gap-2.5">
              {compiled.validationIssues.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-500/[0.07] border border-emerald-600/20 text-center">
                  <CheckCircle2 size={20} className="text-emerald-700 mx-auto mb-1" />
                  <div className="text-[12.5px] font-semibold text-emerald-900">
                    Specification Clean
                  </div>
                  <p className="text-[11px] text-emerald-800/80 mt-0.5">
                    Zero contradictions or missing core details detected.
                  </p>
                </div>
              ) : (
                compiled.validationIssues.map((issue) => {
                  const Icon =
                    issue.severity === 'error'
                      ? AlertCircle
                      : issue.severity === 'warning'
                        ? AlertTriangle
                        : Info;
                  const toneClasses =
                    issue.severity === 'error'
                      ? 'bg-red-500/[0.06] border-red-600/20 text-red-900'
                      : issue.severity === 'warning'
                        ? 'bg-amber-500/[0.08] border-amber-600/25 text-amber-950'
                        : 'bg-[#F9F9F8] border-black/[0.08] text-[#1A1C1E]';

                  return (
                    <div key={issue.id} className={`p-3 rounded-xl border text-[11.5px] ${toneClasses}`}>
                      <div className="flex items-start gap-2">
                        <Icon size={14} className="shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="font-semibold leading-snug">{issue.title}</div>
                          <p className="opacity-85 mt-1 leading-relaxed">{issue.description}</p>
                          <p className="opacity-75 mt-1 text-[10.5px] leading-snug">
                            Fix: {issue.suggestion}
                          </p>
                          {(issue.quickFixVariantId || issue.targetSection) && (
                            <button
                              type="button"
                              onClick={() => applyQuickFix(issue)}
                              className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/90 hover:bg-white border border-black/[0.1] text-[10.5px] font-medium text-[#1A1C1E]"
                            >
                              <Wrench size={10} />
                              {issue.quickFixVariantId ? 'Auto-add component' : 'Open section'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {sidebarTab === 'deps' && (
            <div className="flex flex-col gap-2">
              {compiled.dependencies.length === 0 ? (
                <p className="text-[12px] text-[#8B8F96] p-2 text-center">
                  No inter-component dependencies declared.
                </p>
              ) : (
                compiled.dependencies.map((dep, i) => (
                  <div
                    key={`${dep.sourceVariantId}-${dep.targetCategory}-${i}`}
                    className="p-2.5 rounded-xl border border-black/[0.07] bg-[#FAFAFC] text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2 font-medium text-[#1A1C1E]">
                      <span className="truncate">{dep.sourceName}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full shrink-0 ${
                          dep.status === 'satisfied'
                            ? 'bg-emerald-500/12 text-emerald-700'
                            : 'bg-amber-500/15 text-amber-800'
                        }`}
                      >
                        {dep.status}
                      </span>
                    </div>
                    <div className="text-[#5A5E63] mt-0.5">
                      Requires <span className="font-medium capitalize">{dep.targetCategory}</span>
                    </div>
                    <div className="text-[#8B8F96] mt-0.5 leading-snug">{dep.reason}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Main Output Pane */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="px-5 py-3 border-b border-black/[0.07] bg-white/85 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Prompt output format"
              value={format}
              onChange={(e) => setFormat(e.target.value as PromptOutputFormat)}
              className="h-8 px-2.5 rounded-lg border border-black/[0.1] bg-[#F9F9F8] text-[11.5px] font-medium text-[#1A1C1E] focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25"
            >
              {FORMAT_GROUPS.map((grp) => (
                <optgroup key={grp.label} label={grp.label}>
                  {grp.options.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <div className="inline-flex p-0.5 rounded-lg bg-black/[0.05] text-[11.5px]">
              <button
                type="button"
                onClick={() => setViewMode('inspector')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md ${
                  viewMode === 'inspector'
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63]'
                }`}
              >
                Inspector
                {qualityReport && (
                  <span
                    className={`text-[9.5px] font-mono vp-tabular px-1 py-0.2 rounded-full ${
                      qualityReport.readinessScore >= 82
                        ? 'bg-[#2F7A5D]/12 text-[#2F7A5D]'
                        : 'bg-amber-500/15 text-[#A96812]'
                    }`}
                  >
                    {qualityReport.readinessScore}%
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('structured')}
                className={`px-2.5 py-1 rounded-md ${
                  viewMode === 'structured'
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63]'
                }`}
              >
                Structured
              </button>
              <button
                type="button"
                onClick={() => setViewMode('context')}
                className={`px-2.5 py-1 rounded-md ${
                  viewMode === 'context'
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63]'
                }`}
              >
                Context
              </button>
              <button
                type="button"
                onClick={() => setViewMode('playbook')}
                className={`px-2.5 py-1 rounded-md ${
                  viewMode === 'playbook'
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63]'
                }`}
              >
                Playbook
              </button>
              <button
                type="button"
                onClick={() => setViewMode('tasks')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md ${
                  viewMode === 'tasks'
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63]'
                }`}
              >
                <ListChecks size={11} /> Tasks
              </button>
              <button
                type="button"
                onClick={() => setViewMode('markdown')}
                className={`px-2.5 py-1 rounded-md ${
                  viewMode === 'markdown'
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63]'
                }`}
              >
                Raw MD
              </button>
              <button
                type="button"
                onClick={() => setViewMode('edit')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md ${
                  viewMode === 'edit'
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63]'
                }`}
              >
                <Edit3 size={11} /> Edit
              </button>
              <button
                type="button"
                onClick={() => setViewMode('diff')}
                className={`px-2.5 py-1 rounded-md ${
                  viewMode === 'diff'
                    ? 'bg-white text-[#1A1C1E] font-medium shadow-xs'
                    : 'text-[#5A5E63]'
                }`}
              >
                Diff
              </button>
            </div>
            <span className="text-[11px] font-mono text-[#8B8F96] vp-tabular">
              {compiled.wordCount} words · ~{compiled.estimatedTokens} tokens
            </span>
            {isManuallyEdited && (
              <span className="inline-flex items-center gap-1.5 text-[10.5px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 font-medium">
                Edited manually
                <button
                  type="button"
                  onClick={() => {
                    setCustomPromptOverride(null);
                    showToast('Recompiled prompt from live studio state');
                  }}
                  title="Discard manual edits and recompile"
                  className="inline-flex items-center gap-0.5 underline"
                >
                  <RotateCcw size={10} /> Reset
                </button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {checklist && (
              <button
                type="button"
                onClick={() => setShowChecklist(true)}
                className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[11.5px] font-medium text-[#1A1C1E] vp-tabular"
              >
                <CheckSquare size={12.5} className="text-[#6557E8]" /> Checklist ({checklist.effectiveCompletedCount}/{checklist.total})
              </button>
            )}

            <div ref={bundleRef} className="relative">
              <button
                type="button"
                onClick={() => setShowBundleMenu((v) => !v)}
                aria-expanded={showBundleMenu}
                aria-haspopup="menu"
                className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[11.5px] font-medium text-[#1A1C1E]"
              >
                <FileCode2 size={12.5} className="text-[#5A5E63]" /> AI Bundle <ChevronDown size={11.5} />
              </button>
              {showBundleMenu && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-[270px] rounded-xl bg-white border border-black/[0.1] shadow-xl p-1.5 z-40"
                >
                  <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                    Assistant-Ready Bundles
                  </div>
                  {(
                    [
                      ['claude-md', 'CLAUDE.md', 'Project instructions & tokens'],
                      ['cursorrules', '.cursorrules', 'Imperative editor ruleset'],
                      ['tasks', 'IMPLEMENTATION_TASKS.md', 'Phased ticket plan'],
                    ] as const
                  ).map(([target, fname, desc]) => (
                    <div
                      key={target}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-[#F9F9F8]"
                    >
                      <div className="min-w-0">
                        <div className="text-[12px] font-mono font-semibold text-[#1A1C1E] truncate">
                          {fname}
                        </div>
                        <div className="text-[10.5px] text-[#8B8F96]">{desc}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleAssistantExport(target, 'copy')}
                          title={`Copy ${fname}`}
                          aria-label={`Copy ${fname}`}
                          className="w-6.5 h-6.5 rounded-md border border-black/[0.08] bg-white hover:border-[#6557E8] flex items-center justify-center text-[#5A5E63]"
                        >
                          <Copy size={11} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAssistantExport(target, 'download')}
                          title={`Download ${fname}`}
                          aria-label={`Download ${fname}`}
                          className="w-6.5 h-6.5 rounded-md border border-black/[0.08] bg-white hover:border-[#6557E8] flex items-center justify-center text-[#5A5E63]"
                        >
                          <Download size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => savePromptSnapshot()}
              className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[11.5px] font-medium text-[#1A1C1E]"
            >
              <BookmarkPlus size={12.5} /> Save
            </button>
            <button
              type="button"
              onClick={() => downloadMarkdown(project.name, activeMarkdown)}
              className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[11.5px] font-medium text-[#1A1C1E]"
            >
              <Download size={12.5} /> .MD
            </button>
            <button
              type="button"
              onClick={() =>
                downloadPlainText(
                  project.name,
                  isManuallyEdited ? activeMarkdown : compiled.fullPlainText,
                )
              }
              className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[11.5px] font-medium text-[#1A1C1E]"
            >
              <Download size={12.5} /> .TXT
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-white text-[11.5px] font-medium"
            >
              <Copy size={12.5} /> Copy
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto studio-scrollbar p-6 bg-[#F9F9F8]">
          {viewMode === 'inspector' && qualityReport && (
            <QualityInspectorPanel report={qualityReport} />
          )}
          {viewMode === 'structured' && (
            <div className="max-w-[840px] mx-auto flex flex-col gap-4">
              {isManuallyEdited && (
                <div className="p-3 rounded-xl bg-amber-500/[0.1] border border-amber-600/25 text-[12px] text-amber-950 flex items-center justify-between gap-2">
                  <span>
                    Showing live compiled 13-section view below. Copy/Export currently uses your manual prompt override.
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewMode('edit')}
                    className="font-semibold underline shrink-0"
                  >
                    View edited
                  </button>
                </div>
              )}

              {compiled.sections.map((section) => (
                <section
                  key={section.id}
                  id={`prompt-sec-${section.id}`}
                  className="rounded-2xl bg-white border border-black/[0.08] p-5"
                >
                  <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-black/[0.06]">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-[#1A1C1E] text-white text-[11px] font-mono flex items-center justify-center shrink-0">
                        {section.number}
                      </span>
                      <h2 className="text-[14.5px] font-semibold text-[#1A1C1E] tracking-[-0.015em]">
                        {section.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyToClipboard(section.markdown);
                        showToast(ok ? `Copied section ${section.number}` : 'Copy failed');
                      }}
                      className="h-7 px-2 rounded-md hover:bg-black/[0.05] text-[11px] text-[#5A5E63] inline-flex items-center gap-1"
                    >
                      <Copy size={11} /> Copy
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-[1.6] text-[#1A1C1E]/90">
                    {section.markdown.replace(/^##\s+\d+\.\s+[^\n]+\n\n/, '')}
                  </pre>
                </section>
              ))}
            </div>
          )}

          {viewMode === 'markdown' && (
            <div className="max-w-[880px] mx-auto rounded-2xl bg-white border border-black/[0.08] p-5">
              <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-[1.6] text-[#1A1C1E]">
                {activeMarkdown}
              </pre>
            </div>
          )}

          {viewMode === 'edit' && (
            <div className="max-w-[880px] mx-auto h-full flex flex-col gap-2">
              <div className="text-[11.5px] text-[#5A5E63]">
                Edit the generated specification freely. Manual changes persist locally in IndexedDB until you click Reset.
              </div>
              <textarea
                value={activeMarkdown}
                onChange={(e) => setCustomPromptOverride(e.target.value)}
                className="flex-1 min-h-[520px] w-full p-5 rounded-2xl bg-white border border-black/[0.1] font-mono text-[12px] leading-[1.6] text-[#1A1C1E] focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 resize-none"
              />
            </div>
          )}

          {viewMode === 'context' && <ProjectContextBuilder />}

          {viewMode === 'playbook' && (
            <div className="max-w-[920px] mx-auto flex flex-col gap-4">
              <div className="rounded-2xl bg-white border border-[#EAEAE6] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[14.5px] font-semibold text-[#1A1C1E]">
                    3-Stage Sequential AI Prompt Playbook
                  </h2>
                  <p className="text-[11.5px] text-[#5A5E63] mt-0.5">
                    Paste these three focused prompts in order: Setup → Taste Calibration → Build &amp; Hardening.
                  </p>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#F5F3FF] text-[#6557E8]">
                  prompts/01 → 02 → 03
                </span>
              </div>

              {playbookStages.map((stage) => (
                <section
                  key={stage.id}
                  className="rounded-2xl bg-white border border-[#EAEAE6] overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-[#EAEAE6] bg-[#F9F9F8] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-[#6557E8] text-white font-mono text-[12px] font-semibold flex items-center justify-center shrink-0">
                        {stage.number}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                            {stage.title}
                          </h3>
                          <code className="text-[10.5px] font-mono text-[#6557E8]">
                            prompts/{stage.filename}
                          </code>
                        </div>
                        <p className="text-[11px] text-[#5A5E63]">{stage.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await copyToClipboard(stage.markdown);
                          showToast(ok ? `Copied ${stage.filename}` : 'Copy failed');
                        }}
                        className="h-7 px-2.5 inline-flex items-center gap-1 rounded-lg bg-white border border-[#EAEAE6] hover:border-[#6557E8] text-[11px] font-medium text-[#1A1C1E]"
                      >
                        <Copy size={11} /> Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          downloadNamedFile(stage.filename, stage.markdown, 'text/markdown');
                          showToast(`Downloaded ${stage.filename}`);
                        }}
                        className="h-7 px-2.5 inline-flex items-center gap-1 rounded-lg bg-[#1A1C1E] hover:bg-[#26293A] text-white text-[11px] font-medium"
                      >
                        <Download size={11} /> .MD
                      </button>
                    </div>
                  </div>
                  <pre className="p-5 max-h-[340px] overflow-auto studio-scrollbar whitespace-pre-wrap break-words font-mono text-[11.5px] leading-[1.6] text-[#1A1C1E]/90">
                    {stage.markdown}
                  </pre>
                </section>
              ))}
            </div>
          )}

          {viewMode === 'tasks' && (
            <div className="max-w-[920px] mx-auto flex flex-col gap-5">
              <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[14.5px] font-semibold text-[#1A1C1E]">
                    Phased Implementation Plan ({tasks.length} tickets)
                  </h2>
                  <p className="text-[11.5px] text-[#5A5E63] mt-0.5">
                    Auto-generated from your live tokens, selected components, schema, APIs, motion, and testing strategy.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAssistantExport('tasks', 'copy')}
                    className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F9F9F8] text-[11.5px] font-medium text-[#1A1C1E]"
                  >
                    <Copy size={12} /> Copy Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAssistantExport('tasks', 'download')}
                    className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1A1C1E] hover:bg-[#333336] text-white text-[11.5px] font-medium"
                  >
                    <Download size={12} /> IMPLEMENTATION_TASKS.md
                  </button>
                </div>
              </div>

              {Array.from(new Set(tasks.map((t) => t.phase))).map((phase) => (
                <section key={phase} className="flex flex-col gap-2.5">
                  <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96] px-1">
                    {phase}
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    {tasks
                      .filter((t) => t.phase === phase)
                      .map((task) => {
                        const layerTone =
                          task.layer === 'Design'
                            ? 'bg-sky-500/12 text-sky-900'
                            : task.layer === 'Backend'
                              ? 'bg-amber-500/14 text-amber-900'
                              : task.layer === 'Experience'
                                ? 'bg-violet-500/12 text-violet-900'
                                : task.layer === 'QA'
                                  ? 'bg-emerald-500/12 text-emerald-900'
                                  : 'bg-black/[0.06] text-[#1A1C1E]';

                        return (
                          <div
                            key={task.id}
                            className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-2"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F9F9F8] text-[#1A1C1E] vp-tabular">
                                  {task.id}
                                </span>
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${layerTone}`}>
                                  {task.layer}
                                </span>
                                <span className="text-[13px] font-semibold text-[#1A1C1E]">
                                  {task.title}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  const ticketMd = [
                                    `### ${task.id} · ${task.title} (${task.layer})`,
                                    task.summary,
                                    task.dependsOn.length ? `Depends on: ${task.dependsOn.join(', ')}` : '',
                                    'Acceptance criteria:',
                                    ...task.acceptanceCriteria.map((c) => `- [ ] ${c}`),
                                  ]
                                    .filter(Boolean)
                                    .join('\n');
                                  const ok = await copyToClipboard(ticketMd);
                                  showToast(ok ? `Copied ${task.id}` : 'Copy failed');
                                }}
                                className="h-7 px-2 rounded-md hover:bg-black/[0.05] text-[11px] text-[#5A5E63] inline-flex items-center gap-1 shrink-0"
                              >
                                <Copy size={11} /> Copy
                              </button>
                            </div>
                            <p className="text-[12px] text-[#5A5E63] leading-relaxed">
                              {task.summary}
                            </p>
                            {task.dependsOn.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-[#8B8F96]">
                                <span>Depends on:</span>
                                {task.dependsOn.map((dep) => (
                                  <span
                                    key={dep}
                                    className="font-mono px-1.5 py-0.5 rounded bg-[#F9F9F8] text-[#5A5E63]"
                                  >
                                    {dep}
                                  </span>
                                ))}
                              </div>
                            )}
                            <ul className="mt-1 pt-2 border-t border-black/[0.06] flex flex-col gap-1">
                              {task.acceptanceCriteria.map((ac, idx) => (
                                <li
                                  key={idx}
                                  className="text-[11.5px] text-[#1A1C1E]/85 flex items-start gap-2"
                                >
                                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#6557E8] shrink-0" />
                                  <span>{ac}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {viewMode === 'diff' && (
            <div className="max-w-[960px] mx-auto flex flex-col gap-3">
              <div className="rounded-2xl bg-white border border-black/[0.08] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[12px]">
                  <span className="font-medium text-[#5A5E63]">Compare snapshot:</span>
                  <select
                    value={diffBaseId || promptHistory[0]?.id || ''}
                    onChange={(e) => setDiffBaseId(e.target.value)}
                    className="h-8 px-2 rounded-lg border border-black/[0.1] bg-[#F9F9F8] text-[12px]"
                  >
                    {promptHistory.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.title}
                      </option>
                    ))}
                  </select>
                  <span className="text-[#8B8F96]">→ Current live ({format})</span>
                </div>
                {diffResult && (
                  <div className="flex items-center gap-2 font-mono text-[11px] vp-tabular">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-800 font-semibold">
                      +{diffResult.result.addedCount}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-red-500/12 text-red-800 font-semibold">
                      -{diffResult.result.removedCount}
                    </span>
                  </div>
                )}
              </div>

              {!diffResult ? (
                <div className="p-8 rounded-2xl bg-white border border-dashed border-black/[0.14] text-center text-[12.5px] text-[#8B8F96]">
                  Save a prompt snapshot first to compare revisions against the current live specification.
                </div>
              ) : (
                <div className="rounded-2xl bg-white border border-black/[0.08] overflow-hidden font-mono text-[11px]">
                  <div className="max-h-[600px] overflow-auto studio-scrollbar divide-y divide-black/[0.03]">
                    {diffResult.result.lines.map((line, i) => (
                      <div
                        key={i}
                        className={`px-3 py-0.5 whitespace-pre-wrap break-words flex gap-3 ${
                          line.kind === 'add'
                            ? 'bg-emerald-500/[0.1] text-emerald-950'
                            : line.kind === 'remove'
                              ? 'bg-red-500/[0.09] text-red-950'
                              : 'text-[#5A5E63]'
                        }`}
                      >
                        <span className="w-8 shrink-0 text-right opacity-50 select-none vp-tabular">
                          {line.kind === 'add' ? `+${line.newLine ?? ''}` : line.kind === 'remove' ? `-${line.oldLine ?? ''}` : line.oldLine ?? ''}
                        </span>
                        <span className="flex-1">{line.text || ' '}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ReadinessChecklistModal
        open={showChecklist}
        onClose={() => setShowChecklist(false)}
      />
    </div>
  );
};
