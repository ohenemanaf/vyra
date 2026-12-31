import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookmarkPlus,
  Compass,
  Copy,
  Cpu,
  Eye,
  FileCode2,
  HeartHandshake,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Navigation2,
  Palette,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  ALL_VARIANTS,
  COMPONENT_CATEGORIES,
} from '@/modules/component-libraries/components/registry';
import { NAVIGATION_VARIANTS } from '@/modules/component-libraries/navigation/definitions';
import { VISUAL_PERSONALITY_PRESETS } from '@/modules/design-identity/presets';
import { compileDevelopmentPrompt } from '@/modules/prompt-compiler';
import { copyToClipboard } from '@/modules/export-utils';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

interface StudioCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenNewProject: () => void;
}

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Component Libraries' | 'Visual Personalities' | 'Actions';
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: string;
  run: () => void;
}

export const StudioCommandPalette: React.FC<StudioCommandPaletteProps> = ({
  open,
  onClose,
  onOpenNewProject,
}) => {
  const activeProject = useActiveProject();
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const setActiveComponentCategory = useStudioStore((s) => s.setActiveComponentCategory);
  const applyPersonality = useStudioStore((s) => s.applyPersonality);
  const savePromptSnapshot = useStudioStore((s) => s.savePromptSnapshot);
  const showToast = useStudioStore((s) => s.showToast);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      {
        id: 'nav-blueprint',
        group: 'Navigation',
        label: 'VYRA Blueprint',
        sublabel: 'Describe your idea, infer modules & apply smart defaults',
        icon: <Sparkles size={14} />,
        run: () => setActiveSection('blueprint'),
      },
      {
        id: 'nav-overview',
        group: 'Navigation',
        label: 'Overview Dashboard',
        sublabel: 'Projects, configs, recent prompts',
        icon: <Home size={14} />,
        run: () => setActiveSection('overview'),
      },
      {
        id: 'nav-compose',
        group: 'Navigation',
        label: 'Live Composition Studio',
        sublabel: 'Split-screen tokens, variants & instant website preview',
        icon: <SlidersHorizontal size={14} />,
        run: () => setActiveSection('compose'),
      },
      {
        id: 'nav-references',
        group: 'Navigation',
        label: 'Visual Intelligence & References',
        sublabel: 'Import screenshots, extract palettes & combine elements',
        icon: <ImageIcon size={14} />,
        run: () => setActiveSection('references'),
      },
      {
        id: 'nav-explore',
        group: 'Navigation',
        label: 'Explore Gallery',
        sublabel: 'Complete compositions & pattern discovery',
        icon: <Compass size={14} />,
        run: () => setActiveSection('explore'),
      },
      {
        id: 'nav-identity',
        group: 'Navigation',
        label: 'Design Identity',
        sublabel: 'Personalities, colors, typography, spacing',
        icon: <Palette size={14} />,
        run: () => setActiveSection('identity'),
      },
      {
        id: 'nav-navigation',
        group: 'Navigation',
        label: 'Navigation Studio',
        sublabel: `${NAVIGATION_VARIANTS.length} responsive navigation architectures`,
        icon: <Navigation2 size={14} />,
        run: () => setActiveSection('navigation'),
      },
      {
        id: 'nav-components',
        group: 'Navigation',
        label: 'Component Studio',
        sublabel: `${COMPONENT_CATEGORIES.length} categories, ${ALL_VARIANTS.length - NAVIGATION_VARIANTS.length} configurable variants`,
        icon: <LayoutGrid size={14} />,
        run: () => setActiveSection('components'),
      },
      {
        id: 'nav-preview',
        group: 'Navigation',
        label: 'Preview Studio',
        sublabel: 'Combined website & viewport testing',
        icon: <Eye size={14} />,
        run: () => setActiveSection('preview'),
      },
      {
        id: 'nav-initialize',
        group: 'Navigation',
        label: 'Initialize & VYRA CLI',
        sublabel: 'Export vyra.json, AI bundles & CLI commands',
        icon: <Terminal size={14} />,
        run: () => setActiveSection('initialize'),
      },
      {
        id: 'nav-experience',
        group: 'Navigation',
        label: 'Experience Studio (HCI)',
        sublabel: '7 HCI laws, Nielsen heuristics & state model',
        icon: <HeartHandshake size={14} />,
        run: () => setActiveSection('experience'),
      },
      {
        id: 'nav-architecture',
        group: 'Navigation',
        label: 'Architecture Studio',
        sublabel: 'Full-stack blueprints, security & testing',
        icon: <Cpu size={14} />,
        run: () => setActiveSection('architecture'),
      },
      {
        id: 'nav-prompt',
        group: 'Navigation',
        label: 'Prompt Compiler',
        sublabel: 'Master & focused engineering prompt formats',
        icon: <FileCode2 size={14} />,
        run: () => setActiveSection('prompt'),
      },
    ];

    for (const cat of COMPONENT_CATEGORIES) {
      list.push({
        id: `cat-${cat.id}`,
        group: 'Component Libraries',
        label: cat.label,
        sublabel: cat.description,
        icon: <LayoutGrid size={13} />,
        run: () => {
          setActiveComponentCategory(cat.id);
          setActiveSection('components');
        },
      });
    }

    if (activeProject) {
      for (const preset of VISUAL_PERSONALITY_PRESETS) {
        list.push({
          id: `pers-${preset.id}`,
          group: 'Visual Personalities',
          label: `Apply ${preset.name}`,
          sublabel: preset.tagline,
          accent: preset.identity.palette.accent,
          icon: <Sparkles size={13} />,
          run: () => applyPersonality(preset.id),
        });
      }
    }

    list.push({
      id: 'act-new-project',
      group: 'Actions',
      label: 'Create New Project',
      sublabel: 'Initialize a fresh local project',
      icon: <Plus size={14} />,
      run: () => onOpenNewProject(),
    });

    if (activeProject) {
      list.push(
        {
          id: 'act-copy-prompt',
          group: 'Actions',
          label: 'Copy Full Prompt',
          sublabel: 'Copy compiled Markdown to clipboard',
          icon: <Copy size={14} />,
          run: () => {
            const compiled = compileDevelopmentPrompt(activeProject);
            const content = activeProject.customPromptOverride ?? compiled.fullMarkdown;
            copyToClipboard(content).then((ok) =>
              showToast(ok ? 'Copied full prompt to clipboard' : 'Clipboard copy failed'),
            );
          },
        },
        {
          id: 'act-save-snap',
          group: 'Actions',
          label: 'Save Prompt Snapshot',
          sublabel: 'Store current spec in IndexedDB history',
          icon: <BookmarkPlus size={14} />,
          run: () => {
            savePromptSnapshot();
          },
        },
      );
    }

    return list;
  }, [
    activeProject,
    applyPersonality,
    onOpenNewProject,
    savePromptSnapshot,
    setActiveComponentCategory,
    setActiveSection,
    showToast,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.group.toLowerCase().includes(q) ||
        (it.sublabel?.toLowerCase().includes(q) ?? false),
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered, onClose, open, selectedIndex]);

  const grouped = useMemo(() => {
    const map = new Map<string, Array<{ item: CommandItem; flatIndex: number }>>();
    filtered.forEach((item, flatIndex) => {
      const existing = map.get(item.group) ?? [];
      existing.push({ item, flatIndex });
      map.set(item.group, existing);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/28 backdrop-blur-[2px] flex items-start justify-center pt-[13vh] p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Studio Command Palette"
            className="w-full max-w-[560px] bg-white rounded-2xl border border-black/[0.12] shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-4 h-12 border-b border-black/[0.07] flex items-center gap-2.5">
              <Search size={15} className="text-[#8B8F96] shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to studio view, component library, personality, or action…"
                className="flex-1 text-[13px] text-[#1A1C1E] placeholder:text-[#8B8F96] bg-transparent focus:outline-none"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F9F9F8] border border-black/[0.08] text-[#8B8F96]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[360px] overflow-y-auto studio-scrollbar p-2">
              {grouped.length === 0 ? (
                <div className="py-10 text-center text-[12.5px] text-[#8B8F96]">
                  No commands match “{query}”.
                </div>
              ) : (
                grouped.map(([group, entries]) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                      {group}
                    </div>
                    {entries.map(({ item, flatIndex }) => {
                      const active = flatIndex === selectedIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(flatIndex)}
                          onClick={() => {
                            item.run();
                            onClose();
                          }}
                          className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-3 text-left transition-colors ${
                            active ? 'bg-[#6557E8]/[0.09] text-[#6557E8]' : 'text-[#1A1C1E]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-[#6557E8]/15 text-[#6557E8]'
                                  : 'bg-[#F9F9F8] text-[#5A5E63]'
                              }`}
                            >
                              {item.accent ? (
                                <span
                                  className="w-3 h-3 rounded-full border border-black/10"
                                  style={{ backgroundColor: item.accent }}
                                />
                              ) : (
                                item.icon
                              )}
                            </span>
                            <div className="min-w-0">
                              <div className="text-[12.5px] font-medium truncate">
                                {item.label}
                              </div>
                              {item.sublabel && (
                                <div className="text-[11px] text-[#8B8F96] truncate">
                                  {item.sublabel}
                                </div>
                              )}
                            </div>
                          </div>
                          {active && (
                            <span className="font-mono text-[10px] text-[#6557E8] shrink-0">
                              ↵
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="px-4 py-2 border-t border-black/[0.06] bg-[#FAFAFC] flex items-center justify-between text-[10.5px] text-[#8B8F96]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>Esc Close</span>
              </div>
              <span>VYRA</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
