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
  Image as ImageIcon,
  LayoutGrid,
  Navigation2,
  Palette,
  Plus,
  Redo2,
  Search,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Undo2,
} from 'lucide-react';
import { VyraLogo } from '@/components/VyraLogo';
import type { StudioSection } from '@/types/schema';
import { VISUAL_PERSONALITY_PRESETS } from '@/modules/design-identity/presets';
import { VISUAL_COMPOSITIONS } from '@/modules/explore/compositions';
import { NAVIGATION_VARIANTS } from '@/modules/component-libraries/navigation/definitions';
import { computeJourneyProgress } from '@/modules/blueprint-engine';
import { inspectProjectQuality } from '@/modules/validation-engine/inspector';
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
    title: '01 · Blueprint',
    items: [
      { id: 'blueprint', label: 'VYRA Blueprint', icon: Sparkles },
      { id: 'overview', label: 'Projects & Overview', icon: Home },
    ],
  },
  {
    title: '02 · Studio',
    items: [
      { id: 'compose', label: 'Live Compose', icon: SlidersHorizontal },
      { id: 'references', label: 'Visual References', icon: ImageIcon },
      { id: 'explore', label: 'Explore Gallery', icon: Compass },
      { id: 'identity', label: 'Design Identity', icon: Palette },
      { id: 'navigation', label: 'Navigation', icon: Navigation2 },
      { id: 'components', label: 'Components', icon: LayoutGrid },
      { id: 'preview', label: 'Preview', icon: Eye },
    ],
  },
  {
    title: '03 · Systems',
    items: [
      { id: 'architecture', label: 'Architecture & Stack', icon: Cpu },
      { id: 'experience', label: 'Experience & HCI', icon: HeartHandshake },
    ],
  },
  {
    title: '04 · Intelligence',
    items: [{ id: 'prompt', label: 'Specifications & Audit', icon: FileCode2 }],
  },
  {
    title: '05 · Initialize',
    items: [{ id: 'initialize', label: 'Initialize & CLI', icon: Terminal }],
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
  const promptHistory = useStudioStore((s) => s.promptHistory);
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
    const hasSavedSnapshot = promptHistory.some((h) => h.projectId === activeProject.id);
    const journey = computeJourneyProgress(activeProject, {
      errorCount: errors,
      hciScore: result.hciReport.overallScore,
      hasSavedSnapshot,
    });
    const quality = inspectProjectQuality(activeProject);
    return {
      result,
      errors,
      warnings,
      compCount,
      refCount: activeProject.tasteBrief?.references.length ?? 0,
      hciScore: result.hciReport.overallScore,
      hciGrade: result.hciReport.grade,
      journeyDone: journey.completedCount,
      journeyTotal: journey.total,
      readinessScore: quality.readinessScore,
    };
  }, [activeProject, promptHistory]);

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
    <div className="h-screen w-screen flex overflow-hidden bg-[#F9F9F8] text-[#1A1C1E]">
      {/* Left Studio Rail — Serene Alabaster */}
      <aside className="w-[238px] shrink-0 bg-[#F9F9F8] border-r border-[#EAEAE6] flex flex-col justify-between select-none">
        <div className="overflow-y-auto studio-scrollbar">
          <button
            type="button"
            onClick={onOpenLanding}
            title="View VYRA Home / Landing Page"
            className="w-full h-14 px-4 flex items-center gap-2.5 border-b border-[#EAEAE6] text-left hover:bg-black/[0.025] transition-colors"
          >
            <VyraLogo variant="mark" size={26} />
            <div className="min-w-0">
              <div className="text-[14px] font-semibold tracking-[-0.03em] text-[#1A1C1E] leading-tight truncate">
                VYRA
              </div>
              <div className="text-[9.5px] font-medium tracking-[0.03em] text-[#8B8F96] leading-tight truncate">
                Design. Define. Develop.
              </div>
            </div>
          </button>

          <nav className="p-3 flex flex-col gap-4" aria-label="Studio navigation">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-0.5">
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8B8F96]">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  const badge =
                    item.id === 'components' && compiledSummary
                      ? compiledSummary.compCount
                      : item.id === 'references' && (compiledSummary?.refCount ?? 0) > 0
                        ? compiledSummary?.refCount ?? null
                        : item.id === 'navigation'
                          ? NAVIGATION_VARIANTS.length
                          : item.id === 'explore'
                            ? VISUAL_COMPOSITIONS.length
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
                      disabled={
                        !activeProject &&
                        item.id !== 'overview' &&
                        item.id !== 'explore' &&
                        item.id !== 'blueprint' &&
                        item.id !== 'references' &&
                        item.id !== 'compose'
                      }
                      className={`relative w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[10px] text-[12.5px] transition-all border ${
                        isActive
                          ? 'bg-white text-[#1A1C1E] font-medium border-[#EAEAE6] shadow-[0_1px_2px_rgba(26,28,30,0.04)]'
                          : 'border-transparent text-[#5A5E63] hover:bg-black/[0.03] hover:text-[#1A1C1E] disabled:opacity-40'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <Icon size={14.5} strokeWidth={isActive ? 2 : 1.75} className={isActive ? 'shrink-0 text-[#1A1C1E]' : 'shrink-0 text-[#8B8F96]'} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#6557E8]" aria-hidden="true" />
                        )}
                        {badge !== null && (
                          <span
                            className={`text-[10px] font-mono vp-tabular px-1.5 py-0.5 rounded-full ${
                              isActive
                                ? 'bg-[#F2F2F0] text-[#1A1C1E]'
                                : 'text-[#8B8F96]'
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
                        {!hasErrors && item.id === 'prompt' && compiledSummary && (
                          <span
                            className={`text-[10px] font-mono vp-tabular px-1.5 py-0.5 rounded-full font-medium ${
                              compiledSummary.readinessScore >= 82
                                ? 'bg-[#2F7A5D]/12 text-[#2F7A5D]'
                                : 'bg-amber-500/15 text-[#A96812]'
                            }`}
                          >
                            {compiledSummary.readinessScore}%
                          </span>
                        )}
                        {hasWarnings && item.id !== 'prompt' && (
                          <span className="text-[10px] vp-tabular px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 font-medium">
                            {compiledSummary?.warnings}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Storage Status */}
        <div className="p-3 border-t border-[#EAEAE6] flex flex-col gap-2">
          <button
            type="button"
            onClick={onOpenNewProject}
            className="w-full h-8.5 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[12px] font-medium text-[#1A1C1E] shadow-[0_1px_2px_rgba(26,28,30,0.03)] transition-colors"
          >
            <Plus size={13} />
            New Project
          </button>
          <div className="flex items-center justify-between px-1.5 text-[10.5px] text-[#8B8F96]">
            <span className="inline-flex items-center gap-1.5">
              <HardDrive size={11} />
              {isDesktop ? 'Desktop · Local' : 'IndexedDB'}
            </span>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    saveStatus === 'saved'
                      ? 'bg-[#2F7A5D]'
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
                className="p-0.5 rounded hover:bg-black/[0.05] text-[#8B8F96] hover:text-[#1A1C1E] transition-colors"
              >
                <HelpCircle size={12.5} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Studio Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white">
        {/* Top Context Bar — Calm Frosted Alabaster */}
        <header className="h-14 shrink-0 px-5 bg-[#F9F9F8]/88 backdrop-blur-md border-b border-[#EAEAE6] flex items-center justify-between gap-3 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                className="h-8 px-2.5 inline-flex items-center gap-2 rounded-lg hover:bg-black/[0.05] text-[13px] font-semibold text-[#1A1C1E] transition-colors max-w-[240px]"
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
                <ChevronDown size={13} className="text-[#8B8F96] shrink-0" />
              </button>

              {switcherOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setSwitcherOpen(false)}
                  />
                  <div className="absolute left-0 top-10 w-64 bg-white border border-black/[0.1] rounded-xl shadow-lg p-1.5 z-40">
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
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
                            <span className="truncate font-medium text-[#1A1C1E]">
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
              className="hidden sm:inline-flex items-center justify-between gap-4 h-8 px-3 rounded-full border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[11.5px] text-[#8B8F96] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search size={12} />
                Quick jump…
              </span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] text-[#5A5E63]">
                ⌘K
              </kbd>
            </button>

            {activeProject && (
              <>
                <div className="hidden md:inline-flex items-center gap-0.5 rounded-full border border-[#EAEAE6] bg-white p-0.5 h-8">
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={undo}
                    title="Undo (⌘Z / Ctrl+Z)"
                    aria-label="Undo last change"
                    className="w-7 h-6.5 rounded-full flex items-center justify-center text-[#5A5E63] hover:bg-[#F9F9F8] hover:text-[#1A1C1E] disabled:opacity-35 transition-colors"
                  >
                    <Undo2 size={13} />
                  </button>
                  <button
                    type="button"
                    disabled={!canRedo}
                    onClick={redo}
                    title="Redo (⌘⇧Z / Ctrl+Y)"
                    aria-label="Redo change"
                    className="w-7 h-6.5 rounded-full flex items-center justify-center text-[#5A5E63] hover:bg-[#F9F9F8] hover:text-[#1A1C1E] disabled:opacity-35 transition-colors"
                  >
                    <Redo2 size={13} />
                  </button>
                </div>

                {compiledSummary && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveSection('blueprint')}
                      title={`Blueprint Journey: ${compiledSummary.journeyDone}/${compiledSummary.journeyTotal} stages complete`}
                      className="hidden lg:inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-[#EAEAE6] bg-white hover:border-[#6557E8]/35 text-[11.5px] font-medium text-[#1A1C1E] vp-tabular transition-colors"
                    >
                      <Sparkles size={11.5} className="text-[#6557E8]" />
                      {compiledSummary.journeyDone}/{compiledSummary.journeyTotal} stages
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('prompt')}
                      title={`HCI Readiness Score: ${compiledSummary.hciScore}/100 (${compiledSummary.hciGrade}) — Click to inspect`}
                      className={`hidden xl:inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-[11.5px] font-medium vp-tabular transition-colors ${
                        compiledSummary.hciScore >= 85
                          ? 'bg-white border-[#EAEAE6] text-[#1A1C1E] hover:border-[#2F7A5D]/40'
                          : compiledSummary.hciScore >= 65
                            ? 'bg-amber-500/[0.08] border-amber-600/25 text-amber-900'
                            : 'bg-red-500/[0.08] border-red-600/20 text-red-800'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          compiledSummary.hciScore >= 85
                            ? 'bg-[#2F7A5D]'
                            : compiledSummary.hciScore >= 65
                              ? 'bg-amber-500'
                              : 'bg-red-600'
                        }`}
                      />
                      HCI {compiledSummary.hciScore}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleSaveSnapshot}
                  className="h-8 px-3 inline-flex items-center gap-1.5 rounded-full border border-[#EAEAE6] bg-white hover:border-[#D4D4CE] text-[12px] font-medium text-[#1A1C1E] transition-colors"
                >
                  <BookmarkPlus size={13} />
                  <span className="hidden md:inline">Save Snapshot</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="h-8 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#1A1C1E] hover:bg-[#2C2F34] text-[12px] font-medium text-white shadow-xs transition-colors"
                >
                  <Copy size={12.5} />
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
            className="fixed bottom-5 right-5 z-50 px-3.5 py-2 rounded-xl bg-[#1A1C1E] text-white text-[12px] font-medium shadow-lg flex items-center gap-2"
          >
            <Check size={13} className="text-emerald-400" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
