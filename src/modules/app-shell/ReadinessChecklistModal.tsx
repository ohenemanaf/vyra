import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, RotateCcw, X } from 'lucide-react';
import {
  evaluateReadinessChecklist,
  READINESS_CATEGORIES,
  type ReadinessCategory,
  type ReadinessCheckItem,
} from '@/modules/prompt-compiler/readinessChecklist';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

interface ReadinessChecklistModalProps {
  open: boolean;
  onClose: () => void;
}

export const ReadinessChecklistModal: React.FC<ReadinessChecklistModalProps> = ({
  open,
  onClose,
}) => {
  const project = useActiveProject();
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const setActiveComponentCategory = useStudioStore((s) => s.setActiveComponentCategory);
  const toggleChecklistOverride = useStudioStore((s) => s.toggleChecklistOverride);
  const resetChecklistOverrides = useStudioStore((s) => s.resetChecklistOverrides);

  const [activeCategory, setActiveCategory] = useState<'all' | ReadinessCategory>('all');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  const checklist = useMemo(() => {
    if (!project) return null;
    return evaluateReadinessChecklist(project);
  }, [project]);

  if (!open || !project || !checklist) return null;

  const overrides = project.checklistOverrides ?? {};
  const isChecked = (item: ReadinessCheckItem) =>
    item.id in overrides ? overrides[item.id] : item.completed;

  const completedWithOverrides = checklist.effectiveCompletedCount;
  const percent = checklist.effectivePercent;
  const overrideCount = Object.keys(overrides).length;

  const visibleCategories =
    activeCategory === 'all' ? READINESS_CATEGORIES : [activeCategory];

  const handleToggle = (item: ReadinessCheckItem) => {
    toggleChecklistOverride(item.id, !isChecked(item), item.completed);
  };

  const handleJump = (item: ReadinessCheckItem) => {
    if (item.targetCategory) {
      setActiveComponentCategory(item.targetCategory);
    }
    setActiveSection(item.targetSection);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="readiness-checklist-title"
        className="w-full max-w-[820px] max-h-[86vh] rounded-2xl bg-white border border-black/[0.1] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-black/[0.08] flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="readiness-checklist-title"
                className="text-[16px] font-semibold tracking-[-0.015em] text-[#1A1C1E]"
              >
                40-Point Specification Readiness
              </h2>
              <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#F9F9F8] text-[#1A1C1E] vp-tabular">
                {completedWithOverrides}/{checklist.total} · {percent}%
              </span>
            </div>
            <p className="text-[12px] text-[#5A5E63] mt-0.5">
              Live audit for <span className="font-medium text-[#1A1C1E]">{project.name}</span>. Manual overrides persist locally in IndexedDB, or jump directly to configure any item.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checklist"
            className="w-8 h-8 rounded-lg hover:bg-black/[0.05] flex items-center justify-center text-[#5A5E63] shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Progress Bar & Filters */}
        <div className="px-5 py-3 border-b border-black/[0.07] bg-[#FAFAFC] flex flex-col gap-3 shrink-0">
          <div className="w-full h-2 rounded-full bg-black/[0.08] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                percent >= 85
                  ? 'bg-emerald-600'
                  : percent >= 60
                    ? 'bg-[#6557E8]'
                    : 'bg-amber-500'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`h-7 px-2.5 rounded-lg text-[11.5px] font-medium transition-colors ${
                  activeCategory === 'all'
                    ? 'bg-[#1A1C1E] text-white'
                    : 'bg-white border border-black/[0.09] text-[#5A5E63] hover:text-[#1A1C1E]'
                }`}
              >
                All ({checklist.total})
              </button>
              {READINESS_CATEGORIES.map((cat) => {
                const catItems = checklist.items.filter((i) => i.category === cat);
                const catDone = catItems.filter(isChecked).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`h-7 px-2.5 rounded-lg text-[11px] font-medium transition-colors vp-tabular ${
                      activeCategory === cat
                        ? 'bg-[#1A1C1E] text-white'
                        : 'bg-white border border-black/[0.09] text-[#5A5E63] hover:text-[#1A1C1E]'
                    }`}
                  >
                    {cat} ({catDone}/{catItems.length})
                  </button>
                );
              })}
            </div>

            {overrideCount > 0 && (
              <button
                type="button"
                onClick={resetChecklistOverrides}
                className="h-7 px-2.5 inline-flex items-center gap-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/20 text-amber-900 text-[11px] font-medium"
              >
                <RotateCcw size={11} />
                Reset Overrides ({overrideCount})
              </button>
            )}
          </div>
        </div>

        {/* Checklist Body */}
        <div className="flex-1 overflow-y-auto studio-scrollbar p-5 flex flex-col gap-5">
          {visibleCategories.map((cat) => {
            const catItems = checklist.items.filter((i) => i.category === cat);
            const catDone = catItems.filter(isChecked).length;
            return (
              <section key={cat} className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#8B8F96]">
                    {cat}
                  </h3>
                  <span className="text-[11px] font-mono text-[#8B8F96] vp-tabular">
                    {catDone}/{catItems.length}
                  </span>
                </div>
                <div className="rounded-xl border border-black/[0.08] divide-y divide-black/[0.06] overflow-hidden bg-white">
                  {catItems.map((item) => {
                    const checked = isChecked(item);
                    const overridden = item.id in overrides;
                    return (
                      <div
                        key={item.id}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-[#FAFAFC] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => handleToggle(item)}
                          className="flex items-start gap-3 text-left min-w-0 flex-1"
                        >
                          <span
                            className={`mt-0.5 w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-black/[0.2] text-transparent'
                            }`}
                          >
                            <Check size={11} strokeWidth={3} />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-[12.5px] font-medium ${
                                  checked ? 'text-[#1A1C1E]' : 'text-[#5A5E63]'
                                }`}
                              >
                                {item.label}
                              </span>
                              {overridden && (
                                <span className="text-[9.5px] font-medium px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800">
                                  Override
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#8B8F96] truncate">
                              {item.detail}
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleJump(item)}
                          className="h-7 px-2.5 inline-flex items-center gap-1 rounded-lg bg-[#F9F9F8] hover:bg-[#6557E8] hover:text-white text-[11px] font-medium text-[#1A1C1E] shrink-0 transition-colors"
                        >
                          Open
                          <ArrowUpRight size={11.5} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
