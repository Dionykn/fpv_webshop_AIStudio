import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Locale } from '../types';

interface DiscardConfirmDialogProps {
  open: boolean;
  locale: Locale;
  title?: string;
  body?: string;
  keepLabel?: string;
  discardLabel?: string;
  onKeepEditing: () => void;
  onDiscard: () => void;
}

export const DiscardConfirmDialog: React.FC<DiscardConfirmDialogProps> = ({
  open,
  locale,
  title,
  body,
  keepLabel,
  discardLabel,
  onKeepEditing,
  onDiscard,
}) => {
  const nl = locale === 'nl';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onKeepEditing();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onKeepEditing]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#111214]/70 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={(e) => {
        e.stopPropagation();
        onKeepEditing();
      }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="discard-confirm-dialog-title"
      aria-describedby="discard-confirm-dialog-body"
    >
      <div
        className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-[#FEF2F2] dark:bg-[#2B1618] text-[#DC2626] dark:text-[#F87171] shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3
              id="discard-confirm-dialog-title"
              className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]"
            >
              {title ?? (nl ? 'Wijzigingen annuleren?' : 'Discard changes?')}
            </h3>
            <p
              id="discard-confirm-dialog-body"
              className="mt-1.5 text-xs leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
            >
              {body ??
                (nl
                  ? 'Als u dit venster nu sluit, gaan alle ingevoerde of gewijzigde waarden verloren.'
                  : 'Closing this window now will discard any entered or edited values.')}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onKeepEditing}
            className="px-4 py-2 text-xs font-medium text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {keepLabel ?? (nl ? 'Verder bewerken' : 'Keep Editing')}
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="px-4 py-2 text-xs font-medium text-[#FFFFFF] bg-[#DC2626] rounded-lg hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {discardLabel ?? (nl ? 'Sluiten zonder opslaan' : 'Discard & Close')}
          </button>
        </div>
      </div>
    </div>
  );
};
