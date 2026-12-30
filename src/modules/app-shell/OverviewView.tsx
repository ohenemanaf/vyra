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
    <div className="h-full overflow-y-auto studio-scrollbar">
      <div className="max-w-[1180px] mx-auto px-6 py-7 flex flex-col gap-7">
        {/* Header Band */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-[#171923]">
              VYRA Overview
            </h1>
            <p className="text-[13.5px] text-[#515466] mt-1">
              Turn your vision into something buildable. Design interfaces, define software systems, and prepare AI-ready specifications locally.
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
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F7F8FC] text-[#171923] text-[12.5px] font-medium transition-colors"
            >
              <Upload size={13.5} />
              Import JSON
            </button>
            <button
              type="button"
              onClick={onOpenNewProject}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg bg-[#171923] hover:bg-[#333336] text-white text-[12.5px] font-medium shadow-xs transition-colors"
            >
              <Plus size={14} />
              New Project
            </button>
          </div>
        </div>

        {/* Studio Readiness & HCI Health Strip (Visibility of System Status) */}
        {activeProject && activeStats && (
          <div className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold ${
                      step.done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-black/[0.08] text-[#515466]'
                    }`}
                  >
                    {step.done ? <Check size={11} /> : i + 1}
                  </span>
                  <span className={step.done ? 'font-medium text-[#171923]' : 'text-[#515466]'}>
                    {step.label}
                  </span>
                  {i < 3 && <span className="text-black/15 ml-1">→</span>}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setShowChecklist(true)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F8FC] hover:bg-[#ECECF0] transition-colors text-[12px] font-medium text-[#171923] vp-tabular"
              >
                <CheckSquare size={14} className="text-[#6557E8]" />
                {activeStats.checklistDone}/{activeStats.checklistTotal} Checklist
              </button>

              <button
                type="button"
                onClick={() => setActiveSection('prompt')}
                className="inline-flex items-center gap-3 px-3 py-1.5 rounded-xl bg-[#F7F8FC] hover:bg-[#ECECF0] transition-colors"
              >
                <div className="text-left">
                  <div className="text-[10px] uppercase tracking-[0.06em] font-semibold text-[#818597]">
                    HCI Score
                  </div>
                  <div className="text-[12px] font-semibold text-[#171923] vp-tabular">
                    {activeStats.hciScore}/100 · {activeStats.hciGrade}
                  </div>
                </div>
                <div className="w-16 h-2 rounded-full bg-black/[0.09] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      activeStats.hciScore >= 85
                        ? 'bg-emerald-600'
                        : activeStats.hciScore >= 65
                          ? 'bg-amber-500'
                          : 'bg-red-600'
                    }`}
                    style={{ width: `${activeStats.hciScore}%` }}
                  />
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
                  <span className="w-7 h-7 rounded-lg bg-[#F7F8FC] group-hover:bg-[#6557E8]/[0.1] group-hover:text-[#6557E8] text-[#515466] flex items-center justify-center transition-colors">
                    <Icon size={14} />
                  </span>
                  <ArrowRight size={13} className="text-[#818597] group-hover:translate-x-0.5 group-hover:text-[#171923] transition-all" />
                </div>
                <div className="text-[12.5px] font-semibold text-[#171923]">{item.label}</div>
                <div className="text-[11px] text-[#818597] mt-0.5">{item.sub}</div>
              </button>
            );
          })}
        </div>

        {/* Recent Projects */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[14px] font-semibold text-[#171923] tracking-[-0.01em]">
              Recent Projects ({projects.length})
            </h2>
          </div>

          {projects.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-dashed border-black/[0.14] text-center">
              <p className="text-[13px] text-[#515466]">No projects yet.</p>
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
                          <h3 className="text-[13.5px] font-semibold text-[#171923] truncate">
                            {project.name}
                          </h3>
                          {isActive && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#6557E8]/10 text-[#6557E8] shrink-0">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-[11.5px] text-[#818597] mt-0.5 line-clamp-2 min-h-[30px]">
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

                    <div className="flex items-center justify-between text-[11px] text-[#818597] vp-tabular">
                      <span>
                        {project.designIdentity.personalityName} · {componentCount} components
                      </span>
                      <span>{formatRelative(project.updatedAt)}</span>
                    </div>

                    <div className="pt-2.5 border-t border-black/[0.06] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openProject(project.id, 'identity')}
                        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-[#F7F8FC] hover:bg-[#6557E8] hover:text-white text-[11.5px] font-medium text-[#171923] transition-colors"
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
                          className="w-7 h-7 rounded-lg hover:bg-black/[0.05] flex items-center justify-center text-[#515466]"
                        >
                          <Download size={12.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateProject(project.id)}
                          title="Duplicate project"
                          className="w-7 h-7 rounded-lg hover:bg-black/[0.05] flex items-center justify-center text-[#515466]"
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
                          className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#515466]"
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
                <h2 className="text-[13.5px] font-semibold text-[#171923]">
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
                  className="flex-1 h-8 px-2.5 text-[12px] bg-[#F7F8FC] border border-black/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25"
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
                      <span className="text-[12.5px] font-medium text-[#171923] truncate">
                        {cfg.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#818597] mt-0.5 truncate">
                      {cfg.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {activeProject && (
                      <button
                        type="button"
                        onClick={() => applyConfigurationToActiveProject(cfg.id)}
                        className="h-7 px-2.5 rounded-lg bg-white border border-black/[0.1] hover:border-[#6557E8] text-[11px] font-medium text-[#171923]"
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
                      className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#818597]"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              {savedConfigurations.length === 0 && (
                <p className="text-[12px] text-[#818597] py-4 text-center">
                  No saved configurations yet.
                </p>
              )}
            </div>
          </section>

          {/* Recently Generated Prompts */}
          <section className="rounded-2xl bg-white border border-black/[0.08] p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FileCode2 size={14} className="text-[#6557E8]" />
              <h2 className="text-[13.5px] font-semibold text-[#171923]">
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
                    <div className="text-[12.5px] font-medium text-[#171923] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#818597] mt-0.5 vp-tabular">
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
                      className="w-7 h-7 rounded-lg hover:bg-black/[0.06] flex items-center justify-center text-[#515466]"
                    >
                      <Copy size={12} />
                    </button>
                    <button
                      type="button"
                      title="Download Markdown"
                      onClick={() => downloadMarkdown(item.title, item.markdownContent)}
                      className="w-7 h-7 rounded-lg hover:bg-black/[0.06] flex items-center justify-center text-[#515466]"
                    >
                      <Download size={12} />
                    </button>
                    <button
                      type="button"
                      title="Download TXT"
                      onClick={() => downloadPlainText(item.title, item.plainTextContent)}
                      className="h-7 px-1.5 rounded-lg hover:bg-black/[0.06] text-[10px] font-mono text-[#515466]"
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
                      className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-600 flex items-center justify-center text-[#818597]"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              {promptHistory.length === 0 && (
                <p className="text-[12px] text-[#818597] py-4 text-center">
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
