import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AppShell } from '@/modules/app-shell/AppShell';
import { VyraLogo } from '@/components/VyraLogo';
import { NewProjectModal } from '@/modules/app-shell/NewProjectModal';
import { StudioCommandPalette } from '@/modules/app-shell/StudioCommandPalette';
import { ShortcutsModal } from '@/modules/app-shell/ShortcutsModal';
import { useStudioStore } from '@/store/useStudioStore';

const BlueprintStudioView = lazy(() =>
  import('@/modules/blueprint-studio/BlueprintStudioView').then((m) => ({
    default: m.BlueprintStudioView,
  })),
);
const OverviewView = lazy(() =>
  import('@/modules/app-shell/OverviewView').then((m) => ({ default: m.OverviewView })),
);
const LiveCompositionView = lazy(() =>
  import('@/modules/studio-compose/LiveCompositionView').then((m) => ({
    default: m.LiveCompositionView,
  })),
);
const VisualReferencesView = lazy(() =>
  import('@/modules/visual-intelligence/VisualReferencesView').then((m) => ({
    default: m.VisualReferencesView,
  })),
);
const ExploreStudioView = lazy(() =>
  import('@/modules/explore/ExploreStudioView').then((m) => ({ default: m.ExploreStudioView })),
);
const DesignIdentityView = lazy(() =>
  import('@/modules/app-shell/DesignIdentityView').then((m) => ({ default: m.DesignIdentityView })),
);
const NavigationStudioView = lazy(() =>
  import('@/modules/app-shell/NavigationStudioView').then((m) => ({ default: m.NavigationStudioView })),
);
const ComponentStudioView = lazy(() =>
  import('@/modules/app-shell/ComponentStudioView').then((m) => ({ default: m.ComponentStudioView })),
);
const PreviewStudioView = lazy(() =>
  import('@/modules/app-shell/PreviewStudioView').then((m) => ({ default: m.PreviewStudioView })),
);
const ExperienceStudioView = lazy(() =>
  import('@/modules/experience-studio/ExperienceStudioView').then((m) => ({ default: m.ExperienceStudioView })),
);
const ArchitectureStudioView = lazy(() =>
  import('@/modules/architecture-studio/ArchitectureStudioView').then((m) => ({ default: m.ArchitectureStudioView })),
);
const PromptOutputView = lazy(() =>
  import('@/modules/app-shell/PromptOutputView').then((m) => ({ default: m.PromptOutputView })),
);
const InitializeCliView = lazy(() =>
  import('@/modules/app-shell/InitializeCliView').then((m) => ({ default: m.InitializeCliView })),
);
const LandingPageView = lazy(() =>
  import('@/modules/landing/LandingPageView').then((m) => ({ default: m.LandingPageView })),
);

const ViewFallback: React.FC = () => (
  <div className="h-full w-full flex items-center justify-center text-[12.5px] text-[#818597]">
    Loading workspace…
  </div>
);

export const App: React.FC = () => {
  const hydrate = useStudioStore((s) => s.hydrate);
  const isHydrated = useStudioStore((s) => s.isHydrated);
  const activeSection = useStudioStore((s) => s.activeSection);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);

  const isDesktop = Boolean(window.vyraDesktop?.isDesktop);
  const [showLanding, setShowLanding] = useState<boolean>(() => !isDesktop);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((open) => !open);
        return;
      }

      if (isEditingText) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if (e.ctrlKey && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setShortcutsOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [redo, undo]);

  if (!isHydrated) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F9F9F8] text-[#1A1C1E]">
        <div className="w-16 h-16 rounded-full bg-white border border-[#EAEAE6] shadow-xs flex items-center justify-center mb-4">
          <VyraLogo variant="mark" size={34} />
        </div>
        <div className="text-[14px] font-semibold tracking-[-0.02em] text-[#1A1C1E]">
          VYRA
        </div>
        <div className="text-[12px] text-[#8B8F96] mt-0.5">
          Preparing your workspace…
        </div>
      </div>
    );
  }

  if (showLanding) {
    return (
      <Suspense fallback={<ViewFallback />}>
        <LandingPageView
          onEnterStudio={(section) => {
            if (section) setActiveSection(section);
            setShowLanding(false);
          }}
        />
      </Suspense>
    );
  }

  return (
    <>
      <AppShell
        onOpenNewProject={() => setNewProjectOpen(true)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenLanding={() => setShowLanding(true)}
      >
        <Suspense fallback={<ViewFallback />}>
          {activeSection === 'blueprint' && <BlueprintStudioView />}
          {activeSection === 'overview' && (
            <OverviewView onOpenNewProject={() => setNewProjectOpen(true)} />
          )}
          {activeSection === 'compose' && <LiveCompositionView />}
          {activeSection === 'references' && <VisualReferencesView />}
          {activeSection === 'explore' && <ExploreStudioView />}
          {activeSection === 'identity' && <DesignIdentityView />}
          {activeSection === 'navigation' && <NavigationStudioView />}
          {activeSection === 'components' && <ComponentStudioView />}
          {activeSection === 'preview' && <PreviewStudioView />}
          {activeSection === 'experience' && <ExperienceStudioView />}
          {activeSection === 'architecture' && <ArchitectureStudioView />}
          {activeSection === 'prompt' && <PromptOutputView />}
          {activeSection === 'initialize' && <InitializeCliView />}
        </Suspense>
      </AppShell>

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
      />

      <StudioCommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenNewProject={() => setNewProjectOpen(true)}
      />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </>
  );
};

export default App;
