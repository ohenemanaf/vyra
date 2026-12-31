import React, { useState } from 'react';
import { ArrowRight, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { resolveTasteBrief } from '@/modules/architecture-engine';
import { REFERENCE_ELEMENT_OPTIONS } from '@/modules/visual-intelligence';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

export const TasteBriefSection: React.FC = () => {
  const project = useActiveProject();
  const updateTasteBrief = useStudioStore((s) => s.updateTasteBrief);
  const addDesignReference = useStudioStore((s) => s.addDesignReference);
  const deleteDesignReference = useStudioStore((s) => s.deleteDesignReference);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);

  const [moodDraft, setMoodDraft] = useState('');
  const [antiDraft, setAntiDraft] = useState('');
  const [refTitle, setRefTitle] = useState('');
  const [refSource, setRefSource] = useState('');
  const [refBorrow, setRefBorrow] = useState('');
  const [refAvoid, setRefAvoid] = useState('');

  if (!project) return null;

  const taste = resolveTasteBrief(project);

  const addMood = () => {
    const clean = moodDraft.trim();
    if (!clean) return;
    updateTasteBrief({ moodKeywords: [...taste.moodKeywords, clean] });
    setMoodDraft('');
  };

  const addAnti = () => {
    const clean = antiDraft.trim();
    if (!clean) return;
    updateTasteBrief({ antiPatterns: [...taste.antiPatterns, clean] });
    setAntiDraft('');
  };

  const handleAddRef = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refTitle.trim()) return;
    addDesignReference({
      title: refTitle,
      sourceHint: refSource,
      borrowNotes: refBorrow,
      avoidNotes: refAvoid,
    });
    setRefTitle('');
    setRefSource('');
    setRefBorrow('');
    setRefAvoid('');
  };

  return (
    <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-[#6557E8]" />
          <div>
            <h2 className="text-[14.5px] font-semibold text-[#1A1C1E]">
              Design Taste &amp; Reference Brief
            </h2>
            <p className="text-[11.5px] text-[#5A5E63]">
              Anchor 3–5 visual inspirations with explicit originality rules so your product never looks generic.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSection('references')}
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F5F3FF] hover:bg-[#EDE9FE] text-[#6557E8] transition-colors"
          >
            Open Visual References Studio
            <ArrowRight size={11} />
          </button>
        </div>
      </div>

      {/* Originality Mandate */}
      <div>
        <label
          htmlFor="taste-originality-rule"
          className="block text-[11.5px] font-semibold text-[#1A1C1E] mb-1"
        >
          Originality Mandate
        </label>
        <textarea
          id="taste-originality-rule"
          rows={2}
          value={taste.originalityRule}
          onChange={(e) => updateTasteBrief({ originalityRule: e.target.value })}
          className="w-full p-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px] text-[#1A1C1E] focus:outline-none focus:ring-2 focus:ring-[#6557E8]/25 resize-none"
        />
      </div>

      {/* Mood Keywords & Anti-Patterns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="p-3.5 rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] flex flex-col gap-2">
          <span className="text-[12px] font-semibold text-[#1A1C1E]">Mood Keywords</span>
          <div className="flex gap-1.5">
            <input
              value={moodDraft}
              onChange={(e) => setMoodDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addMood();
                }
              }}
              placeholder="e.g., Editorial, Crisp, Architectural"
              className="flex-1 h-8 px-2.5 rounded-lg border border-[#EAEAE6] bg-white text-[12px]"
            />
            <button
              type="button"
              onClick={addMood}
              disabled={!moodDraft.trim()}
              className="h-8 px-2.5 rounded-lg bg-[#1A1C1E] text-white text-[11px] font-medium disabled:opacity-40"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {taste.moodKeywords.map((kw, idx) => (
              <span
                key={`${kw}-${idx}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#EAEAE6] text-[11px] text-[#1A1C1E]"
              >
                {kw}
                <button
                  type="button"
                  aria-label={`Remove mood ${kw}`}
                  onClick={() =>
                    updateTasteBrief({
                      moodKeywords: taste.moodKeywords.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-[#8B8F96] hover:text-[#C33D4D]"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#F9F9F8] border border-[#EAEAE6] flex flex-col gap-2">
          <span className="text-[12px] font-semibold text-[#1A1C1E]">Anti-Patterns to Avoid</span>
          <div className="flex gap-1.5">
            <input
              value={antiDraft}
              onChange={(e) => setAntiDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addAnti();
                }
              }}
              placeholder="e.g., Heavy neon glows, overcrowded cards"
              className="flex-1 h-8 px-2.5 rounded-lg border border-[#EAEAE6] bg-white text-[12px]"
            />
            <button
              type="button"
              onClick={addAnti}
              disabled={!antiDraft.trim()}
              className="h-8 px-2.5 rounded-lg bg-[#1A1C1E] text-white text-[11px] font-medium disabled:opacity-40"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {taste.antiPatterns.map((ap, idx) => (
              <span
                key={`${ap}-${idx}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#EAEAE6] text-[11px] text-[#5A5E63]"
              >
                {ap}
                <button
                  type="button"
                  aria-label={`Remove anti-pattern ${ap}`}
                  onClick={() =>
                    updateTasteBrief({
                      antiPatterns: taste.antiPatterns.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-[#8B8F96] hover:text-[#C33D4D]"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Visual References (3–5 recommended) */}
      <div className="pt-2 border-t border-[#EAEAE6] flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] font-semibold text-[#1A1C1E]">
            Visual References ({taste.references.length}/5 recommended)
          </span>
          <span className="text-[10.5px] text-[#8B8F96]">
            Borrow rhythm &amp; principles — never clone branding or layouts.
          </span>
        </div>

        <form onSubmit={handleAddRef} className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <input
            value={refTitle}
            onChange={(e) => setRefTitle(e.target.value)}
            placeholder="Reference name (e.g., Linear Marketing)"
            className="h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px]"
          />
          <input
            value={refSource}
            onChange={(e) => setRefSource(e.target.value)}
            placeholder="Source note (e.g., linear.app or saved screenshot)"
            className="h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px]"
          />
          <input
            value={refBorrow}
            onChange={(e) => setRefBorrow(e.target.value)}
            placeholder="What to borrow (spacing, typography, restraint)"
            className="h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px]"
          />
          <div className="flex gap-2">
            <input
              value={refAvoid}
              onChange={(e) => setRefAvoid(e.target.value)}
              placeholder="What to avoid (dark-only chrome, copy)"
              className="flex-1 h-8.5 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px]"
            />
            <button
              type="submit"
              disabled={!refTitle.trim()}
              className="h-8.5 px-3 rounded-lg bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12px] font-medium inline-flex items-center gap-1 disabled:opacity-40 shrink-0"
            >
              <Plus size={12} /> Add
            </button>
          </div>
        </form>

        {taste.references.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {taste.references.map((ref) => (
              <div
                key={ref.id}
                className="p-3 rounded-xl border border-[#EAEAE6] bg-[#F9F9F8] flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  {ref.imageDataUrl && (
                    <img
                      src={ref.imageDataUrl}
                      alt={ref.title}
                      className="w-12 h-10 rounded-md object-cover border border-[#EAEAE6] shrink-0"
                    />
                  )}
                  <div className="min-w-0 text-[11.5px] space-y-1 flex-1">
                    <div className="font-semibold text-[#1A1C1E] flex items-center gap-2">
                      <span className="truncate">{ref.title}</span>
                      {ref.sourceHint && (
                        <span className="font-mono text-[10px] text-[#6557E8] truncate">
                          {ref.sourceHint}
                        </span>
                      )}
                    </div>
                    {ref.extractedColors && ref.extractedColors.length > 0 && (
                      <div className="flex items-center gap-1">
                        {ref.extractedColors.map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="w-3 h-3 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    )}
                    {ref.borrowedElements && ref.borrowedElements.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {ref.borrowedElements.map((tag) => {
                          const label =
                            REFERENCE_ELEMENT_OPTIONS.find((o) => o.id === tag)?.shortLabel ?? tag;
                          return (
                            <span
                              key={tag}
                              className="px-1.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#6557E8] text-[9.5px] font-medium"
                            >
                              {label}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    {ref.borrowNotes && (
                      <div className="text-[#5A5E63]">
                        <span className="font-medium text-[#2F7A5D]">Borrow:</span> {ref.borrowNotes}
                      </div>
                    )}
                    {ref.avoidNotes && (
                      <div className="text-[#5A5E63]">
                        <span className="font-medium text-[#A96812]">Avoid:</span> {ref.avoidNotes}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteDesignReference(ref.id)}
                  aria-label={`Remove reference ${ref.title}`}
                  className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-[#C33D4D] flex items-center justify-center text-[#8B8F96] shrink-0"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
