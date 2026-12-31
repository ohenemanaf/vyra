import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckSquare,
  Compass,
  Copy,
  Cpu,
  Download,
  FileCode2,
  FolderOpen,
  HeartHandshake,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import { evaluateReadinessChecklist } from '@/modules/prompt-compiler/readinessChecklist';
import {
  copyToClipboard,
  downloadJsonConfig,
  downloadMarkdown,
  downloadPlainText,
} from '@/modules/export-utils';
import { ConfirmDialog } from './ConfirmDialog';
import { ReadinessChecklistModal } from './ReadinessChecklistModal';

interface OverviewViewProps {
  onOpenNewProject: () => void;
}

function formatRelative(ts: number): string {
  const diffSec = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(ts).toLocaleDateString();
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onOpenNewProject }) => {
  const projects = useStudioStore((s) => s.projects);
  const activeProject = useActiveProject();
  const savedConfigurations = useStudioStore((s) => s.savedConfigurations);
  const promptHistory = useStudioStore((s) => s.promptHistory);
  const openProject = useStudioStore((s) => s.openProject);
  const duplicateProject = useStudioStore((s) => s.duplicateProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);
  const importProjectJson = useStudioStore((s) => s.importProjectJson);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const saveCurrentAsConfiguration = useStudioStore((s) => s.saveCurrentAsConfiguration);
  const applyConfigurationToActiveProject = useStudioStore(
    (s) => s.applyConfigurationToActiveProject,
  );
  const deleteConfiguration = useStudioStore((s) => s.deleteConfiguration);
  const deletePromptHistory = useStudioStore((s) => s.deletePromptHistory);
  const showToast = useStudioStore((s) => s.showToast);

  const [configName, setConfigName] = useState('');
  const [showSaveConfig, setShowSaveConfig] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importProjectJson(text);
    if (!res.ok) {
      showToast(res.error ?? 'Failed to import JSON');
    }
    e.target.value = '';
  };
  const [pendingDelete, setPendingDelete] = useState<{
    kind: 'project' | 'config' | 'history';
    id: string;
    label: string;
  } | null>(null);

  const activeStats = useMemo(() => {
    if (!activeProject) return null;
    const compiled = compileDevelopmentPrompt(activeProject);
    const checklist = evaluateReadinessChecklist(activeProject);
    const compTotal = Object.values(activeProject.selectedComponents).reduce(
      (sum, arr) => sum + arr.length,
      0,
    );
    return {
      hciScore: compiled.hciReport.overallScore,
      hciGrade: compiled.hciReport.grade,
      checklistDone: checklist.effectiveCompletedCount,
      checklistTotal: checklist.total,
      checklistDotStates: checklist.items.map((item) => {
        const ov = activeProject.checklistOverrides ?? {};
        return item.id in ov ? ov[item.id] : item.completed;
      }),
      hasIdentity: Boolean(activeProject.designIdentity.personalityId),
      hasNav: Boolean(activeProject.selectedNavigation),
      hasCoreComponents:
        activeProject.selectedComponents.heroes.length > 0 &&
        activeProject.selectedComponents.buttons.length > 0 &&
        activeProject.selectedComponents.footers.length > 0,
      compTotal,
      promptReady: compiled.validationIssues.filter((i) => i.severity === 'error').length === 0,
    };
  }, [activeProject]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configName.trim()) return;
    await saveCurrentAsConfiguration(configName, '');
    setConfigName('');
    setShowSaveConfig(false);
  };

  return (
    <div className="h-full overflow-y-auto studio-scrollbar bg-[#F9F9F8]">
      <div className="max-w-[1060px] mx-auto px-7 py-9 flex flex-col gap-8">
        {/* Header Band */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-[#1A1C1E]">
              VYRA Overview
            </h1>
            <p className="text-[14px] text-[#5A5E63] mt-1">
              Space to think. Clarity to build — design systems, verify compliance, and prepare AI specifications locally.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => setActiveSection('blueprint')}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12.5px] font-medium transition-colors"
            >
              <Sparkles size={13.5} />
              Open VYRA Blueprint
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[#1A1C1E] text-[12.5px] font-medium transition-colors"
            >
              <Upload size={13.5} />
              Import JSON
            </button>
            <button
              type="button"
              onClick={onOpenNewProject}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#1A1C1E] hover:bg-[#2C2F34] text-white text-[12.5px] font-medium shadow-xs transition-colors"
            >
              <Plus size={14} />
              New Project
            </button>
          </div>
        </div>

        {/* Clearspace Calm Readiness & 40-Dot Focus Matrix */}
        {activeProject && activeStats && (
          <div className="rounded-[22px] bg-white border border-[#EAEAE6] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                {[
                  { label: 'Design Identity', done: activeStats.hasIdentity, target: 'identity' as const },
                  { label: 'Navigation', done: activeStats.hasNav, target: 'navigation' as const },
                  { label: `Components (${activeStats.compTotal})`, done: activeStats.hasCoreComponents, target: 'components' as const },
                  { label: 'Prompt Ready', done: activeStats.promptReady, target: 'prompt' as const },
                ].map((step, i) => (
                  <button
                    key={step.label}
                    type="button"
                    onClick={() => setActiveSection(step.target)}
                    className="inline-flex items-center gap-2 text-[12px] hover:text-[#6557E8] transition-colors"
                  >
                    <span
                      className={`w-4.5 h-4.5 rounded-full flex items-center justify-center text-[10px] font-semibold ${
                        step.done
                          ? 'bg-[#2F7A5D] text-white'
                          : 'bg-[#F2F2F0] text-[#5A5E63]'
                      }`}
                    >
                      {step.done ? <Check size={10} strokeWidth={2.8} /> : i + 1}
                    </span>
                    <span className={step.done ? 'font-medium text-[#1A1C1E]' : 'text-[#5A5E63]'}>
                      {step.label}
                    </span>
                    {i < 3 && <span className="text-[#D4D4CE] ml-0.5">·</span>}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowChecklist(true)}
                className="group inline-flex items-center gap-3 self-start text-left"
                title="Open 40-Point Specification Readiness Checklist"
              >
                <div className="grid grid-cols-20 gap-1" aria-hidden="true">
                  {activeStats.checklistDotStates.map((done, idx) => (
                    <span
                      key={idx}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        done ? 'bg-[#2F7A5D]' : 'bg-[#EAEAE6] group-hover:bg-[#D4D4CE]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11.5px] font-mono text-[#5A5E63] group-hover:text-[#1A1C1E] vp-tabular">
                  {activeStats.checklistDone}/{activeStats.checklistTotal}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setShowChecklist(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] hover:border-[#D4D4CE] transition-colors text-[12px] font-medium text-[#1A1C1E] vp-tabular"
              >
                <CheckSquare size={13.5} className="text-[#2F7A5D]" />
                {activeStats.checklistDone}/{activeStats.checklistTotal} Checklist
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('prompt')}
                className="inline-flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] hover:border-[#D4D4CE] transition-colors"
              >
                <svg viewBox="0 0 36 36" className="w-8 h-8 -rotate-90 shrink-0" aria-hidden="true">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#EAEAE6" strokeWidth="3.5" />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke={activeStats.hciScore >= 85 ? '#2F7A5D' : activeStats.hciScore >= 65 ? '#A96812' : '#C33D4D'}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.round((activeStats.hciScore / 100) * 88)} 88`}
                  />
                </svg>
                <div className="text-left">
                  <div className="text-[9.5px] uppercase tracking-[0.06em] font-semibold text-[#8B8F96] leading-tight">
                    HCI Score
                  </div>
                  <div className="text-[12px] font-semibold text-[#1A1C1E] vp-tabular leading-tight">
                    {activeStats.hciScore}/100 · {activeStats.hciGrade}
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Quick Studio Launch Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { id: 'explore' as const, label: '01 · Design Studio', sub: 'Explore, identity, nav & UI kit', icon: Compass },
            { id: 'experience' as const, label: '02 · Experience', sub: 'HCI laws, Nielsen & 15 states', icon: HeartHandshake },
            { id: 'architecture' as const, label: '03 · Systems & Stack', sub: '17 domains, schema & APIs', icon: Cpu },
            { id: 'initialize' as const, label: '04 · Initialize & CLI', sub: 'vyra.json, bundles & terminal', icon: FileCode2 },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!activeProject && item.id !== 'explore'}
                onClick={() => setActiveSection(item.id)}
                className="group text-left p-3.5 rounded-xl bg-white border border-black/[0.08] hover:border-black/[0.16] hover:shadow-xs transition-all disabled:opacity-45"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F9F9F8] group-hover:bg-[#6557E8]/[0.1] group-hover:text-[#6557E8] text-[#5A5E63] flex items-center justify-center transition-colors">
                    <Icon size={14} />
                  </span>
                  <ArrowRight size={13} className="text-[#8B8F96] group-hover:translate-x-0.5 group-hover:text-[#1A1C1E] transition-all" />
                </div>
                <div className="text-[12.5px] font-semibold text-[#1A1C1E]">{item.label}</div>
                <div className="text-[11px] text-[#8B8F96] mt-0.5">{item.sub}</div>
              </button>
            );
          })}
        </div>

        {/* Recent Projects */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[14px] font-semibold text-[#1A1C1E] tracking-[-0.01em]">
              Recent Projects ({projects.length})
            </h2>
          </div>

          {projects.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-dashed border-black/[0.14] text-center">
              <p className="text-[13px] text-[#5A5E63]">No projects yet.</p>
              <button
                type="button"
                onClick={onOpenNewProject}
                className="mt-3 h-8 px-3.5 rounded-lg bg-[#6557E8] text-white text-[12px] font-medium"
              >
                Create your first project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {projects.map((project) => {
                const isActive = project.id === activeProject?.id;
                const componentCount = Object.values(project.selectedComponents).reduce(
                  (acc, list) => acc + list.length,
                  0,
                );
                const { palette } = project.designIdentity;

                return (
                  <div
                    key={project.id}
                    className={`rounded-2xl bg-white border p-4 flex flex-col gap-3 transition-all ${
                      isActive
                        ? 'border-[#6557E8]/60 ring-1 ring-[#6557E8]/15 shadow-xs'
                        : 'border-black/[0.08] hover:border-black/[0.16]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-[13.5px] font-semibold text-[#1A1C1E] truncate">
                            {project.name}
                          </h3>
                          {isActive && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#6557E8]/10 text-[#6557E8] shrink-0">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-[11.5px] text-[#8B8F96] mt-0.5 line-clamp-2 min-h-[30px]">
                          {project.description || 'No description added yet.'}
                        </p>
                      </div>
                    </div>

                    {/* Palette Swatch Bar */}
                    <div className="flex h-2.5 rounded-full overflow-hidden border border-black/[0.06]">
                      {[palette.background, palette.surfaceSubtle, palette.border, palette.accent, palette.textPrimary].map(
                        (hex, i) => (
                          <span key={i} className="flex-1" style={{ backgroundColor: hex }} />
                        ),
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#8B8F96] vp-tabular">
                      <span>
                        {project.designIdentity.personalityName} · {componentCount} components
                      </span>
                      <span>{formatRelative(project.updatedAt)}</span>
                    </div>

                    <div className="pt-2.5 border-t border-black/[0.06] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openProject(project.id, 'identity')}
                        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-[#F9F9F8] hover:bg-[#6557E8] hover:text-white text-[11.5px] font-medium text-[#1A1C1E] transition-colors"
                      >
                        <FolderOpen size={12} />
                        Open Studio
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            downloadJsonConfig(project.name, project);
                            showToast(`Exported ${project.name}.json`);
                          }}
                          title="Export project JSON"
                          aria-label={`Export ${project.name} as JSON`}
                          className="w-7 h-7 rounded-lg hover:bg-black/[0.05] flex items-center justify-center text-[#5A5E63]"
                        >
                          <Download size={12.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateProject(project.id)}
                          title="Duplicate project"
                          className="w-7 h-7 rounded-lg hover:bg-black/[0.05] flex items-center justify-center text-[#5A5E63]"
                        >
                          <Copy size={12.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              kind: 'project',
                              id: project.id,
                              label: project.name,
                            })
                          }
                          title="Delete project"
                          aria-label={`Delete ${project.name}`}
                          className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#5A5E63]"
                        >
                          <Trash2 size={12.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Saved Configurations & Prompt History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pb-4">
          {/* Saved Configurations */}
          <section className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark size={14} className="text-[#6557E8]" />
                <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                  Saved Configurations
                </h2>
              </div>
              {activeProject && (
                <button
                  type="button"
                  onClick={() => setShowSaveConfig((v) => !v)}
                  className="text-[11.5px] font-medium text-[#6557E8] hover:underline"
                >
                  {showSaveConfig ? 'Cancel' : '+ Save Current'}
                </button>
              )}
            </div>

            {showSaveConfig && (
              <form onSubmit={handleSaveConfig} className="flex gap-2">
                <input
                  value={configName}
                  onChange={(e) => setConfigName(e.target.value)}
                  placeholder="Preset name (e.g., Warm Docs System)"
                  className="flex-1 h-8 px-2.5 text-[12px] bg-[#F9F9F8] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25"
                />
                <button
                  type="submit"
                  className="h-8 px-3 rounded-lg bg-[#6557E8] text-white text-[11.5px] font-medium"
                >
                  Save
                </button>
              </form>
            )}

            <div className="flex flex-col gap-2">
              {savedConfigurations.map((cfg) => (
                <div
                  key={cfg.id}
                  className="p-3 rounded-xl bg-[#FAFAFC] border border-black/[0.06] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: cfg.designIdentity.palette.accent }}
                      />
                      <span className="text-[12.5px] font-medium text-[#1A1C1E] truncate">
                        {cfg.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#8B8F96] mt-0.5 truncate">
                      {cfg.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {activeProject && (
                      <button
                        type="button"
                        onClick={() => applyConfigurationToActiveProject(cfg.id)}
                        className="h-7 px-2.5 rounded-lg bg-white border border-black/[0.1] hover:border-[#6557E8] text-[11px] font-medium text-[#1A1C1E]"
                      >
                        Apply
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          kind: 'config',
                          id: cfg.id,
                          label: cfg.name,
                        })
                      }
                      title="Delete configuration"
                      aria-label={`Delete ${cfg.name}`}
                      className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#8B8F96]"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              {savedConfigurations.length === 0 && (
                <p className="text-[12px] text-[#8B8F96] py-4 text-center">
                  No saved configurations yet.
                </p>
              )}
            </div>
          </section>

          {/* Recently Generated Prompts */}
          <section className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FileCode2 size={14} className="text-[#6557E8]" />
              <h2 className="text-[13.5px] font-semibold text-[#1A1C1E]">
                Recently Generated Prompts
              </h2>
            </div>

            <div className="flex flex-col gap-2 max-h-[280px] overflow-y-auto studio-scrollbar">
              {promptHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#FAFAFC] border border-black/[0.06] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-medium text-[#1A1C1E] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#8B8F96] mt-0.5 vp-tabular">
                      {item.wordCount} words · ~{item.estimatedTokens} tokens · {formatRelative(item.createdAt)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title="Copy Markdown"
                      onClick={async () => {
                        const ok = await copyToClipboard(item.markdownContent);
                        showToast(ok ? 'Copied snapshot to clipboard' : 'Copy failed');
                      }}
                      className="w-7 h-7 rounded-lg hover:bg-black/[0.06] flex items-center justify-center text-[#5A5E63]"
                    >
                      <Copy size={12} />
                    </button>
                    <button
                      type="button"
                      title="Download Markdown"
                      onClick={() => downloadMarkdown(item.title, item.markdownContent)}
                      className="w-7 h-7 rounded-lg hover:bg-black/[0.06] flex items-center justify-center text-[#5A5E63]"
                    >
                      <Download size={12} />
                    </button>
                    <button
                      type="button"
                      title="Download TXT"
                      onClick={() => downloadPlainText(item.title, item.plainTextContent)}
                      className="h-7 px-1.5 rounded-lg hover:bg-black/[0.06] text-[10px] font-mono text-[#5A5E63]"
                    >
                      TXT
                    </button>
                    <button
                      type="button"
                      title="Delete snapshot"
                      aria-label={`Delete ${item.title}`}
                      onClick={() =>
                        setPendingDelete({
                          kind: 'history',
                          id: item.id,
                          label: item.title,
                        })
                      }
                      className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#8B8F96]"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              {promptHistory.length === 0 && (
                <p className="text-[12px] text-[#8B8F96] py-4 text-center">
                  Save a snapshot from the top bar or Prompt Output screen.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      <ReadinessChecklistModal
        open={showChecklist}
        onClose={() => setShowChecklist(false)}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title={
          pendingDelete?.kind === 'project'
            ? `Delete project "${pendingDelete.label}"?`
            : pendingDelete?.kind === 'config'
              ? `Remove configuration "${pendingDelete.label}"?`
              : `Delete snapshot "${pendingDelete?.label ?? ''}"?`
        }
        description="This permanently removes the selected item from your local IndexedDB store. Focus starts on Cancel to prevent accidental deletion."
        confirmLabel="Delete Permanently"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          if (pendingDelete.kind === 'project') deleteProject(pendingDelete.id);
          if (pendingDelete.kind === 'config') deleteConfiguration(pendingDelete.id);
          if (pendingDelete.kind === 'history') deletePromptHistory(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
};
