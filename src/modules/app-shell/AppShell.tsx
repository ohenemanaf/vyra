import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  Compass,
  Copy,
  Cpu,
  Eye,
  FileCode2,
  HardDrive,
  HeartHandshake,
  HelpCircle,
  Home,
  LayoutGrid,
  Navigation2,
  Palette,
  Plus,
  Redo2,
  Search,
  Terminal,
  Undo2,
} from 'lucide-react';
import { VyraLogo } from '@/components/VyraLogo';
import type { StudioSection } from '@/types/schema';
import { VISUAL_PERSONALITY_PRESETS } from '@/modules/design-identity/presets';
import { NAVIGATION_VARIANTS } from '@/modules/component-libraries/navigation/definitions';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import { copyToClipboard } from '@/modules/export-utils';

interface AppShellProps {
  onOpenNewProject: () => void;
  onOpenCommandPalette: () => void;
  onOpenShortcuts: () => void;
  onOpenLanding?: () => void;
  children: React.ReactNode;
}

interface NavGroup {
  title: string;
  items: Array<{
    id: StudioSection;
    label: string;
    icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Studio',
    items: [{ id: 'overview', label: 'Overview', icon: Home }],
  },
  {
    title: '01 · Design Studio',
    items: [
      { id: 'explore', label: 'Explore Gallery', icon: Compass },
      { id: 'identity', label: 'Design Identity', icon: Palette },
      { id: 'navigation', label: 'Navigation', icon: Navigation2 },
      { id: 'components', label: 'Components', icon: LayoutGrid },
      { id: 'preview', label: 'Preview', icon: Eye },
    ],
  },
  {
    title: '02 · Experience Studio',
    items: [{ id: 'experience', label: 'HCI & Usability', icon: HeartHandshake }],
  },
  {
    title: '03 · Systems',
    items: [{ id: 'architecture', label: 'Systems & Stack', icon: Cpu }],
  },
  {
    title: '04 · Specifications & CLI',
    items: [
      { id: 'prompt', label: 'Specifications', icon: FileCode2 },
      { id: 'initialize', label: 'Initialize', icon: Terminal },
    ],
  },
];

export const AppShell: React.FC<AppShellProps> = ({
  onOpenNewProject,
  onOpenCommandPalette,
  onOpenShortcuts,
  onOpenLanding,
  children,
}) => {
  const isDesktop = Boolean(window.vyraDesktop?.isDesktop);
  const projects = useStudioStore((s) => s.projects);
  const activeProject = useActiveProject();
  const activeSection = useStudioStore((s) => s.activeSection);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const openProject = useStudioStore((s) => s.openProject);
  const applyPersonality = useStudioStore((s) => s.applyPersonality);
  const canUndo = useStudioStore((s) => s.undoStack.length > 0);
  const canRedo = useStudioStore((s) => s.redoStack.length > 0);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const saveStatus = useStudioStore((s) => s.saveStatus);
  const savePromptSnapshot = useStudioStore((s) => s.savePromptSnapshot);
  const showToast = useStudioStore((s) => s.showToast);
  const toastMessage = useStudioStore((s) => s.toastMessage);

  const [switcherOpen, setSwitcherOpen] = useState(false);

  const compiledSummary = useMemo(() => {
    if (!activeProject) return null;
    const result = compileDevelopmentPrompt(activeProject);
    const errors = result.validationIssues.filter((i) => i.severity === 'error').length;
    const warnings = result.validationIssues.filter((i) => i.severity === 'warning').length;
    const compCount = Object.values(activeProject.selectedComponents).reduce(
      (sum, arr) => sum + arr.length,
      0,
    );
    return {
      result,
      errors,
      warnings,
      compCount,
      hciScore: result.hciReport.overallScore,
      hciGrade: result.hciReport.grade,
    };
  }, [activeProject]);

  const handleCopyPrompt = async () => {
    if (!activeProject || !compiledSummary) return;
    const content =
      activeProject.customPromptOverride ?? compiledSummary.result.fullMarkdown;
    const ok = await copyToClipboard(content);
    showToast(ok ? 'Copied full prompt to clipboard' : 'Could not access clipboard');
  };

  const handleSaveSnapshot = async () => {
    if (!activeProject) return;
    await savePromptSnapshot();
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#F7F8FC] text-[#171923]">
      {/* Left Studio Rail */}
      <aside className="w-[232px] shrink-0 bg-[#FFFFFF] border-r border-black/[0.08] flex flex-col justify-between select-none">
        <div className="overflow-y-auto studio-scrollbar">
          <button
            type="button"
            onClick={onOpenLanding}
            title="View VYRA Home / Landing Page"
            className="w-full h-14 px-4 flex items-center gap-2.5 border-b border-black/[0.06] text-left hover:bg-[#F7F8FC] transition-colors"
          >
            <VyraLogo variant="mark" size={28} />
            <div className="min-w-0">
              <div className="text-[14px] font-semibold tracking-[-0.03em] text-[#171923] leading-tight truncate">
                VYRA
              </div>
              <div className="text-[9.5px] font-medium tracking-[0.03em] text-[#818597] leading-tight truncate">
                Design. Define. Develop.
              </div>
            </div>
          </button>

          <nav className="p-2.5 flex flex-col gap-3.5" aria-label="Studio navigation">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-0.5">
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.07em] text-[#818597]">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  const badge =
                    item.id === 'components' && compiledSummary
                      ? compiledSummary.compCount
                      : item.id === 'navigation'
                        ? NAVIGATION_VARIANTS.length
                        : item.id === 'explore'
                          ? 6
                          : null;
                  const hasErrors = item.id === 'prompt' && (compiledSummary?.errors ?? 0) > 0;
                  const hasWarnings =
                    item.id === 'prompt' &&
                    !hasErrors &&
                    (compiledSummary?.warnings ?? 0) > 0;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      disabled={!activeProject && item.id !== 'overview' && item.id !== 'explore'}
                      className={`relative w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[12.5px] transition-colors ${
                        isActive
                          ? 'bg-[#6557E8]/[0.09] text-[#6557E8] font-medium'
                          : 'text-[#515466] hover:bg-black/[0.04] hover:text-[#171923] disabled:opacity-40'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <Icon size={15} strokeWidth={isActive ? 2 : 1.75} className="shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {badge !== null && (
                        <span
                          className={`text-[10.5px] vp-tabular px-1.5 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-[#6557E8]/15 text-[#6557E8]'
                              : 'bg-black/[0.05] text-[#818597]'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                      {hasErrors && (
                        <span className="text-[10px] vp-tabular px-1.5 py-0.5 rounded-full bg-red-500/12 text-red-700 font-medium">
                          {compiledSummary?.errors}
                        </span>
                      )}
                      {hasWarnings && (
                        <span className="text-[10px] vp-tabular px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 font-medium">
                          {compiledSummary?.warnings}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Storage Status */}
        <div className="p-3 border-t border-black/[0.06] flex flex-col gap-2">
          <button
            type="button"
            onClick={onOpenNewProject}
            className="w-full h-8 inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/[0.1] bg-[#F7F8FC] hover:bg-white hover:border-black/[0.16] text-[12px] font-medium text-[#171923] transition-colors"
          >
            <Plus size={13} />
            New Project
          </button>
          <div className="flex items-center justify-between px-1 text-[10.5px] text-[#818597]">
            <span className="inline-flex items-center gap-1.5">
              <HardDrive size={11} />
              {isDesktop ? 'Desktop · Local' : 'IndexedDB'}
            </span>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    saveStatus === 'saved'
                      ? 'bg-emerald-600'
                      : saveStatus === 'saving'
                        ? 'bg-amber-500'
                        : 'bg-red-600'
                  }`}
                />
                {saveStatus === 'saved'
                  ? 'Saved'
                  : saveStatus === 'saving'
                    ? 'Saving…'
                    : 'Error'}
              </span>
              <button
                type="button"
                onClick={onOpenShortcuts}
                title="Keyboard shortcuts (?)"
                aria-label="Open keyboard shortcuts"
                className="p-0.5 rounded hover:bg-black/[0.06] text-[#818597] hover:text-[#171923] transition-colors"
              >
                <HelpCircle size={12.5} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Studio Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Context Bar */}
        <header className="h-14 shrink-0 px-5 bg-white/92 backdrop-blur-sm border-b border-black/[0.07] flex items-center justify-between gap-3 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                className="h-8 px-2.5 inline-flex items-center gap-2 rounded-lg hover:bg-black/[0.05] text-[13px] font-semibold text-[#171923] transition-colors max-w-[240px]"
              >
                {activeProject && (
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: activeProject.designIdentity.palette.accent }}
                  />
                )}
                <span className="truncate">
                  {activeProject?.name ?? 'No Project Selected'}
                </span>
                <ChevronDown size={13} className="text-[#818597] shrink-0" />
              </button>

              {switcherOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setSwitcherOpen(false)}
                  />
                  <div className="absolute left-0 top-10 w-64 bg-white border border-black/[0.1] rounded-xl shadow-lg p-1.5 z-40">
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#818597]">
                      Projects ({projects.length})
                    </div>
                    <div className="max-h-56 overflow-y-auto studio-scrollbar">
                      {projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            openProject(p.id);
                            setSwitcherOpen(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[12px] text-left hover:bg-black/[0.04] transition-colors"
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
                              style={{ backgroundColor: p.designIdentity.palette.accent }}
                            />
                            <span className="truncate font-medium text-[#171923]">
                              {p.name}
                            </span>
                          </span>
                          {p.id === activeProject?.id && (
                            <Check size={12} className="text-[#6557E8] shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="mt-1 pt-1 border-t border-black/[0.06]">
                      <button
                        type="button"
                        onClick={() => {
                          setSwitcherOpen(false);
                          onOpenNewProject();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#6557E8] hover:bg-[#6557E8]/[0.07]"
                      >
                        <Plus size={13} />
                        Create New Project
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick Personality Swatch Strip */}
            {activeProject && (
              <div
                className="hidden lg:flex items-center gap-1 pl-3 border-l border-black/[0.08]"
                title="Switch visual personality"
              >
                {VISUAL_PERSONALITY_PRESETS.map((preset) => {
                  const active = activeProject.designIdentity.personalityId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPersonality(preset.id)}
                      title={`${preset.name} — ${preset.tagline}`}
                      aria-label={`Apply ${preset.name} personality`}
                      className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                        active ? 'ring-2 ring-[#6557E8] ring-offset-1 scale-105' : 'hover:scale-110 opacity-80 hover:opacity-100'
                      }`}
                      style={{
                        background: preset.identity.palette.background,
                        border: '1px solid rgba(0,0,0,0.16)',
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: preset.identity.palette.accent }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="hidden sm:inline-flex items-center justify-between gap-4 h-8 px-2.5 rounded-lg border border-black/[0.09] bg-[#F7F8FC] hover:bg-white hover:border-black/[0.15] text-[11.5px] text-[#818597] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search size={12} />
                Quick jump…
              </span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-black/[0.08] text-[#515466]">
                ⌘K
              </kbd>
            </button>

            {activeProject && (
              <>
                <div className="hidden md:inline-flex items-center gap-0.5 rounded-lg border border-black/[0.09] bg-[#F7F8FC] p-0.5 h-8">
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={undo}
                    title="Undo (⌘Z / Ctrl+Z)"
                    aria-label="Undo last change"
                    className="w-7 h-6.5 rounded-md flex items-center justify-center text-[#515466] hover:bg-white hover:text-[#171923] disabled:opacity-35 transition-colors"
                  >
                    <Undo2 size={13} />
                  </button>
                  <button
                    type="button"
                    disabled={!canRedo}
                    onClick={redo}
                    title="Redo (⌘⇧Z / Ctrl+Y)"
                    aria-label="Redo change"
                    className="w-7 h-6.5 rounded-md flex items-center justify-center text-[#515466] hover:bg-white hover:text-[#171923] disabled:opacity-35 transition-colors"
                  >
                    <Redo2 size={13} />
                  </button>
                </div>

                {compiledSummary && (
                  <button
                    type="button"
                    onClick={() => setActiveSection('prompt')}
                    title={`HCI Readiness Score: ${compiledSummary.hciScore}/100 (${compiledSummary.hciGrade}) — Click to inspect`}
                    className={`hidden xl:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-[11.5px] font-medium vp-tabular transition-colors ${
                      compiledSummary.hciScore >= 85
                        ? 'bg-emerald-500/[0.08] border-emerald-600/20 text-emerald-800 hover:bg-emerald-500/[0.14]'
                        : compiledSummary.hciScore >= 65
                          ? 'bg-amber-500/[0.09] border-amber-600/25 text-amber-900 hover:bg-amber-500/[0.16]'
                          : 'bg-red-500/[0.08] border-red-600/20 text-red-800 hover:bg-red-500/[0.14]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        compiledSummary.hciScore >= 85
                          ? 'bg-emerald-600'
                          : compiledSummary.hciScore >= 65
                            ? 'bg-amber-500'
                            : 'bg-red-600'
                      }`}
                    />
                    HCI {compiledSummary.hciScore}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveSnapshot}
                  className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F7F8FC] text-[12px] font-medium text-[#171923] transition-colors"
                >
                  <BookmarkPlus size={13} />
                  <span className="hidden md:inline">Save Snapshot</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="h-8 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-[12px] font-medium text-white shadow-xs transition-colors"
                >
                  <Copy size={13} />
                  <span>Copy Prompt</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Active Studio Module */}
        <main className="flex-1 min-h-0 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full overflow-hidden"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Studio Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 px-3.5 py-2 rounded-xl bg-[#171923] text-white text-[12px] font-medium shadow-lg flex items-center gap-2"
          >
            <Check size={13} className="text-emerald-400" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
