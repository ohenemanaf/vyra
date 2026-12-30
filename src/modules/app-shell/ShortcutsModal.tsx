import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: '⌘K / Ctrl K', action: 'Open Studio Command Palette' },
  { keys: '⌘Z / Ctrl Z', action: 'Undo last project change' },
  { keys: '⌘⇧Z / Ctrl Y', action: 'Redo undone change' },
  { keys: '?', action: 'Open keyboard shortcuts guide' },
  { keys: 'Esc', action: 'Close active dialog, palette, or fullscreen preview' },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/28 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcuts-title"
            className="w-full max-w-[440px] bg-white rounded-2xl border border-black/[0.1] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-black/[0.07] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Keyboard size={15} className="text-[#6557E8]" />
                <h2 id="shortcuts-title" className="text-[14px] font-semibold text-[#171923]">
                  Keyboard Shortcuts
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shortcuts dialog"
                className="w-7 h-7 rounded-lg hover:bg-black/[0.06] flex items-center justify-center text-[#515466]"
              >
                <X size={15} />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-2">
              {SHORTCUTS.map((s) => (
                <div
                  key={s.keys}
                  className="flex items-center justify-between gap-4 py-1.5 px-2 rounded-lg hover:bg-[#F7F8FC]"
                >
                  <span className="text-[12.5px] text-[#171923]">{s.action}</span>
                  <kbd className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-[#F7F8FC] border border-black/[0.1] text-[#515466] shrink-0">
                    {s.keys}
                  </kbd>
                </div>
              ))}
            </div>
            <div className="px-5 py-2.5 bg-[#FAFAFC] border-t border-black/[0.06] text-[11px] text-[#818597]">
              Designed for keyboard-first control &amp; rapid recognition over recall.
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
