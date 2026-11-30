import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmButtonStyles =
    variant === 'danger'
      ? 'bg-[#EF4444] active:bg-red-600 text-white'
      : variant === 'warning'
        ? 'bg-[#F59E0B] active:bg-amber-600 text-gray-950'
        : 'bg-[#059568] active:bg-[#047857] text-white';

  const iconWrapStyles =
    variant === 'danger'
      ? 'bg-red-50 text-[#EF4444]'
      : variant === 'warning'
        ? 'bg-amber-50 text-[#B45309]'
        : 'bg-emerald-50 text-[#059568]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-[440px] rounded-t-2xl bg-white border-t border-gray-200 px-5 pt-3 pb-6 pb-safe shadow-lg">
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-300"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconWrapStyles}`}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2
              id="confirm-dialog-title"
              className="text-lg font-semibold text-gray-900"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fechar"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-500 active:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-gray-600">{message}</p>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className={`w-full min-h-[52px] px-5 rounded-xl text-sm font-semibold ${confirmButtonStyles}`}
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full min-h-[48px] px-5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 active:bg-[#F9FAFB]"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
