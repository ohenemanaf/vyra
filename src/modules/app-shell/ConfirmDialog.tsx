import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}) => {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // Focus Cancel by default on destructive actions (Error Prevention)
    setTimeout(() => cancelRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel, open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onCancel}
          className="fixed inset-0 z-50 bg-black/32 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-desc"
            className="w-full max-w-[400px] bg-white rounded-2xl border border-black/[0.1] shadow-2xl p-5"
          >
            <div className="flex items-start gap-3">
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  destructive
                    ? 'bg-red-500/10 text-red-600'
                    : 'bg-[#6557E8]/10 text-[#6557E8]'
                }`}
              >
                <AlertTriangle size={17} />
              </span>
              <div className="min-w-0">
                <h3
                  id="confirm-dialog-title"
                  className="text-[14.5px] font-semibold text-[#171923] tracking-[-0.015em]"
                >
                  {title}
                </h3>
                <p
                  id="confirm-dialog-desc"
                  className="text-[12.5px] text-[#515466] mt-1 leading-relaxed"
                >
                  {description}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                ref={cancelRef}
                type="button"
                onClick={onCancel}
                className="h-8 px-3.5 rounded-lg border border-black/[0.12] bg-white hover:bg-[#F7F8FC] text-[12px] font-medium text-[#171923] transition-colors"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`h-8 px-3.5 rounded-lg text-[12px] font-medium text-white transition-colors ${
                  destructive
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#6557E8] hover:bg-[#5144CB]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
