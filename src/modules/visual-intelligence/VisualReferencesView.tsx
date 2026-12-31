import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ClipboardPaste,
  Image as ImageIcon,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import type { DesignReferenceItem, ReferenceElementTag } from '@/types/schema';
import { resolveTasteBrief } from '@/modules/architecture-engine';
import {
  extractColorsAndCompressImage,
  INSPIRATION_MODE_LABELS,
  REFERENCE_ELEMENT_OPTIONS,
  suggestPalettePatchFromSwatches,
  synthesizeVisualDirection,
} from '@/modules/visual-intelligence';
import { darkenHex, pickReadableForeground } from '@/modules/design-identity/tokens';
import { useActiveProject, useStudioStore } from '@/store/useStudioStore';

export const VisualReferencesView: React.FC = () => {
  const project = useActiveProject();
  const addDesignReference = useStudioStore((s) => s.addDesignReference);
  const updateDesignReference = useStudioStore((s) => s.updateDesignReference);
  const deleteDesignReference = useStudioStore((s) => s.deleteDesignReference);
  const updateTasteBrief = useStudioStore((s) => s.updateTasteBrief);
  const updatePalette = useStudioStore((s) => s.updatePalette);
  const setActiveSection = useStudioStore((s) => s.setActiveSection);
  const showToast = useStudioStore((s) => s.showToast);

  const [title, setTitle] = useState('');
  const [sourceHint, setSourceHint] = useState('');
  const [borrowNotes, setBorrowNotes] = useState('');
  const [avoidNotes, setAvoidNotes] = useState('');
  const [inspirationMode, setInspirationMode] =
    useState<NonNullable<DesignReferenceItem['inspirationMode']>>('structural-rhythm');
  const [borrowedElements, setBorrowedElements] = useState<ReferenceElementTag[]>([]);
  const [draftImage, setDraftImage] = useState<string | undefined>(undefined);
  const [draftColors, setDraftColors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImageFile = useCallback(
    async (file: File | Blob, fallbackName?: string) => {
      if (!file.type.startsWith('image/')) {
        showToast('Please choose an image file (PNG, JPG, WebP)');
        return;
      }
      setIsProcessing(true);
      try {
        const result = await extractColorsAndCompressImage(file);
        setDraftImage(result.imageDataUrl);
        setDraftColors(result.extractedColors);
        if (fallbackName && !title.trim()) {
          setTitle(fallbackName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
        }
        showToast(
          `Screenshot analyzed locally (${result.extractedColors.length} swatches extracted)`,
        );
      } catch {
        showToast('Could not read that image locally');
      } finally {
        setIsProcessing(false);
      }
    },
    [showToast, title],
  );

  // Global clipboard paste listener for instant local screenshot intake
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            void processImageFile(blob, `Pasted Reference`);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [processImageFile]);

  const taste = useMemo(() => (project ? resolveTasteBrief(project) : null), [project]);
  const synthesis = useMemo(
    () => (taste ? synthesizeVisualDirection(taste.references) : null),
    [taste],
  );

  if (!project || !taste || !synthesis) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#F9F9F8] px-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#EAEAE6] flex items-center justify-center mb-3">
          <ImageIcon size={20} className="text-[#6557E8]" />
        </div>
        <h2 className="text-[16px] font-semibold text-[#1A1C1E]">No active project</h2>
        <p className="text-[13px] text-[#5A5E63] mt-1 max-w-sm">
          Open or create a project to import screenshots and extract color palettes locally.
        </p>
        <button
          type="button"
          onClick={() => setActiveSection('overview')}
          className="mt-4 h-9 px-4 rounded-full bg-[#1A1C1E] text-white text-[12.5px] font-medium"
        >
          Go to Overview
        </button>
      </div>
    );
  }

  const toggleDraftElement = (tag: ReferenceElementTag) => {
    setBorrowedElements((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleApplySwatch = (hex: string) => {
    updatePalette({
      accent: hex,
      accentHover: darkenHex(hex, 0.14).toUpperCase(),
      accentForeground: pickReadableForeground(hex),
    });
    showToast(`Applied ${hex} as brand accent`);
  };

  const handleApplySmartAccent = () => {
    if (synthesis.combinedPalette.length === 0) return;
    const patch = suggestPalettePatchFromSwatches(
      synthesis.combinedPalette,
      project.designIdentity.colorMode,
    );
    updatePalette(patch);
    showToast(`Applied smart accent ${patch.accent ?? ''} from references`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !draftImage) return;
    addDesignReference({
      title: title.trim() || 'Visual Reference',
      sourceHint: sourceHint.trim(),
      borrowNotes: borrowNotes.trim(),
      avoidNotes: avoidNotes.trim(),
      inspirationMode,
      borrowedElements: borrowedElements.length > 0 ? borrowedElements : undefined,
      imageDataUrl: draftImage,
      extractedColors: draftColors.length > 0 ? draftColors : undefined,
    });
    setTitle('');
    setSourceHint('');
    setBorrowNotes('');
    setAvoidNotes('');
    setBorrowedElements([]);
    setDraftImage(undefined);
    setDraftColors([]);
  };

  const handleAttachScreenshotToRef = async (refId: string, file: File) => {
    if (!file.type.startsWith('image/')) return;
    try {
      const result = await extractColorsAndCompressImage(file);
      updateDesignReference(refId, {
        imageDataUrl: result.imageDataUrl,
        extractedColors: result.extractedColors,
      });
      showToast(`Attached screenshot & extracted ${result.extractedColors.length} swatches`);
    } catch {
      showToast('Failed to process screenshot locally');
    }
  };

  const toggleExistingElement = (ref: DesignReferenceItem, tag: ReferenceElementTag) => {
    const curr = ref.borrowedElements ?? [];
    const next = curr.includes(tag) ? curr.filter((t) => t !== tag) : [...curr, tag];
    updateDesignReference(ref.id, { borrowedElements: next });
  };

  return (
    <div className="h-full overflow-y-auto studio-scrollbar bg-[#F9F9F8]">
      <div className="max-w-[1060px] mx-auto px-7 py-8 flex flex-col gap-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6557E8] mb-1">
              <ImageIcon size={12} />
              02 · Studio · Visual Intelligence
            </div>
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-[#1A1C1E]">
              Show VYRA what you want.
            </h1>
            <p className="text-[13.5px] text-[#5A5E63] mt-1 max-w-2xl">
              Drop or paste screenshots locally, extract colour palettes right inside your browser canvas, and tag exactly what to borrow from each reference — no external uploads, zero cloning.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('compose')}
            className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#1A1C1E] hover:bg-[#2C2F34] text-white text-[12.5px] font-medium shrink-0 self-start sm:self-auto transition-colors"
          >
            Open Live Compose
            <ArrowRight size={13.5} />
          </button>
        </div>

        {/* Live Visual Direction Synthesis Banner */}
        <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6557E8]">
                <Sparkles size={12} />
                Visual Direction Synthesis
              </div>
              <p className="text-[13px] font-medium text-[#1A1C1E] mt-1 leading-relaxed">
                {synthesis.summarySentence ||
                  'Add references below and tag elements (e.g., Navigation from A, Hero from B, Dashboard Layout from C) to synthesize one cohesive design direction.'}
              </p>
            </div>
            {synthesis.combinedPalette.length > 0 && (
              <button
                type="button"
                onClick={handleApplySmartAccent}
                className="h-8.5 px-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12px] font-medium shrink-0 transition-colors"
              >
                <Wand2 size={13} />
                Apply Smart Accent
              </button>
            )}
          </div>

          {synthesis.combinedPalette.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EAEAE6]">
              <span className="text-[11px] font-medium text-[#8B8F96]">
                Extracted swatches (click to apply as accent):
              </span>
              {synthesis.combinedPalette.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => handleApplySwatch(hex)}
                  title={`Set ${hex} as brand accent`}
                  className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] hover:border-[#1A1C1E]/40 text-[10.5px] font-mono text-[#1A1C1E] transition-colors"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/10"
                    style={{ backgroundColor: hex }}
                  />
                  {hex}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-[#EAEAE6]">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2F7A5D] shrink-0">
              Originality Mandate
            </span>
            <input
              value={taste.originalityRule}
              onChange={(e) => updateTasteBrief({ originalityRule: e.target.value })}
              className="flex-1 h-8 px-2.5 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[11.5px] text-[#5A5E63] focus:outline-none focus:ring-2 focus:ring-[#6557E8]/20"
            />
          </div>
        </section>

        {/* Reference Intake Composer */}
        <section className="rounded-2xl bg-white border border-[#EAEAE6] p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[14.5px] font-semibold text-[#1A1C1E]">
              Add Visual Reference
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#8B8F96]">
              <ClipboardPaste size={12} />
              Press Ctrl+V / ⌘V anywhere to paste a screenshot locally
            </span>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Dropzone */}
            <div className="lg:col-span-5 flex flex-col gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void processImageFile(file, file.name);
                  e.target.value = '';
                }}
              />
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void processImageFile(file, file.name);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`relative min-h-[180px] rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all overflow-hidden ${
                  isDragging
                    ? 'border-[#6557E8] bg-[#F5F3FF]'
                    : 'border-[#EAEAE6] bg-[#F9F9F8] hover:border-[#D4D4CE]'
                }`}
              >
                {draftImage ? (
                  <>
                    <img
                      src={draftImage}
                      alt="Reference preview"
                      className="max-h-[160px] w-full object-contain rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDraftImage(undefined);
                        setDraftColors([]);
                      }}
                      aria-label="Clear screenshot preview"
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#1A1C1E]/85 text-white flex items-center justify-center hover:bg-[#1A1C1E]"
                    >
                      <X size={13} />
                    </button>
                  </>
                ) : (
                  <>
                    <Upload size={20} className="text-[#8B8F96] mb-2" />
                    <div className="text-[12.5px] font-semibold text-[#1A1C1E]">
                      {isProcessing
                        ? 'Extracting colors locally…'
                        : 'Drop screenshot or click to browse'}
                    </div>
                    <div className="text-[11px] text-[#8B8F96] mt-0.5">
                      PNG, JPG, WebP · Compressed into local IndexedDB
                    </div>
                  </>
                )}
              </div>

              {draftColors.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10.5px] text-[#8B8F96]">Extracted:</span>
                  {draftColors.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => handleApplySwatch(hex)}
                      title={`Preview ${hex} as brand accent`}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] text-[10px] font-mono text-[#1A1C1E]"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                      {hex}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Metadata & Element Borrowing */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#1A1C1E] mb-1">
                    Reference Title
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Clearspace Calm, Linear"
                    className="w-full h-9 px-3 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#1A1C1E] mb-1">
                    Source Domain / Note
                  </label>
                  <input
                    value={sourceHint}
                    onChange={(e) => setSourceHint(e.target.value)}
                    placeholder="e.g., linear.app or family.co"
                    className="w-full h-9 px-3 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12.5px]"
                  />
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-[#1A1C1E] mb-1.5">
                  What elements are you borrowing?
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {REFERENCE_ELEMENT_OPTIONS.map((opt) => {
                    const active = borrowedElements.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleDraftElement(opt.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                          active
                            ? 'bg-[#6557E8] text-white border-[#6557E8]'
                            : 'bg-[#F9F9F8] text-[#5A5E63] border-[#EAEAE6] hover:text-[#1A1C1E]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#1A1C1E] mb-1">
                    What to borrow
                  </label>
                  <input
                    value={borrowNotes}
                    onChange={(e) => setBorrowNotes(e.target.value)}
                    placeholder="Spacing rhythm, calm hierarchy, border restraint"
                    className="w-full h-9 px-3 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#1A1C1E] mb-1">
                    What to avoid
                  </label>
                  <input
                    value={avoidNotes}
                    onChange={(e) => setAvoidNotes(e.target.value)}
                    placeholder="Exact copy, logo marks, dark-only lock-in"
                    className="w-full h-9 px-3 rounded-lg border border-[#EAEAE6] bg-[#F9F9F8] text-[12px]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-[#F9F9F8] border border-[#EAEAE6]">
                  {(['structural-rhythm', 'visual-mood', 'interaction-cue'] as const).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setInspirationMode(mode)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                          inspirationMode === mode
                            ? 'bg-white text-[#1A1C1E] shadow-xs border border-[#EAEAE6]'
                            : 'text-[#5A5E63] hover:text-[#1A1C1E]'
                        }`}
                      >
                        {INSPIRATION_MODE_LABELS[mode]}
                      </button>
                    ),
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!title.trim() && !draftImage}
                  className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#6557E8] hover:bg-[#5144CB] text-white text-[12.5px] font-medium disabled:opacity-40 transition-colors"
                >
                  <Plus size={14} />
                  Save Reference
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Saved References Grid */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#1A1C1E]">
              Saved Visual References ({taste.references.length})
            </h2>
            <span className="text-[11.5px] text-[#8B8F96]">
              Click any chip to combine elements across references
            </span>
          </div>

          {taste.references.length === 0 ? (
            <div className="rounded-2xl bg-white border border-dashed border-[#EAEAE6] p-10 text-center">
              <ImageIcon size={24} className="mx-auto text-[#8B8F96] mb-2" />
              <div className="text-[13.5px] font-semibold text-[#1A1C1E]">
                No references saved yet
              </div>
              <p className="text-[12px] text-[#5A5E63] mt-1">
                Paste a screenshot (Ctrl+V / ⌘V) or upload 2–5 inspirations above to synthesize your visual system.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {taste.references.map((ref) => (
                <article
                  key={ref.id}
                  className="rounded-2xl bg-white border border-[#EAEAE6] overflow-hidden flex flex-col"
                >
                  <div className="relative h-40 bg-[#F9F9F8] border-b border-[#EAEAE6] flex items-center justify-center overflow-hidden">
                    {ref.imageDataUrl ? (
                      <img
                        src={ref.imageDataUrl}
                        alt={ref.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <label className="cursor-pointer flex flex-col items-center gap-1.5 text-[#8B8F96] hover:text-[#1A1C1E] transition-colors">
                        <Upload size={18} />
                        <span className="text-[11.5px] font-medium">Attach local screenshot</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleAttachScreenshotToRef(ref.id, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}

                    {ref.imageDataUrl && (
                      <label className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-sm border border-[#EAEAE6] text-[10.5px] font-medium text-[#1A1C1E] cursor-pointer hover:bg-white">
                        Replace image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleAttachScreenshotToRef(ref.id, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteDesignReference(ref.id)}
                      aria-label={`Delete reference ${ref.title}`}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/92 border border-[#EAEAE6] text-[#8B8F96] hover:text-[#C33D4D] flex items-center justify-center"
                    >
                      <Trash2 size={12.5} />
                    </button>
                  </div>

                  <div className="p-4 flex flex-col gap-3 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[13.5px] font-semibold text-[#1A1C1E] truncate">
                          {ref.title}
                        </h3>
                        {ref.sourceHint && (
                          <div className="text-[11px] font-mono text-[#6557E8] truncate">
                            {ref.sourceHint}
                          </div>
                        )}
                      </div>
                      {ref.inspirationMode && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] text-[10px] font-medium text-[#5A5E63] shrink-0">
                          {INSPIRATION_MODE_LABELS[ref.inspirationMode]}
                        </span>
                      )}
                    </div>

                    {ref.extractedColors && ref.extractedColors.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ref.extractedColors.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => handleApplySwatch(hex)}
                            title={`Set ${hex} as brand accent`}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#F9F9F8] border border-[#EAEAE6] hover:border-[#1A1C1E]/40 text-[10px] font-mono text-[#1A1C1E]"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/10"
                              style={{ backgroundColor: hex }}
                            />
                            {hex}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1">
                      {REFERENCE_ELEMENT_OPTIONS.map((opt) => {
                        const active = ref.borrowedElements?.includes(opt.id) ?? false;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => toggleExistingElement(ref, opt.id)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
                              active
                                ? 'bg-[#6557E8] text-white border-[#6557E8]'
                                : 'bg-[#F9F9F8] text-[#5A5E63] border-[#EAEAE6] hover:text-[#1A1C1E]'
                            }`}
                          >
                            {opt.shortLabel}
                          </button>
                        );
                      })}
                    </div>

                    {(ref.borrowNotes || ref.avoidNotes) && (
                      <div className="text-[11.5px] space-y-1 pt-2 border-t border-[#EAEAE6]/70">
                        {ref.borrowNotes && (
                          <div className="text-[#5A5E63]">
                            <span className="font-semibold text-[#2F7A5D]">Borrow:</span>{' '}
                            {ref.borrowNotes}
                          </div>
                        )}
                        {ref.avoidNotes && (
                          <div className="text-[#5A5E63]">
                            <span className="font-semibold text-[#A96812]">Avoid:</span>{' '}
                            {ref.avoidNotes}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
