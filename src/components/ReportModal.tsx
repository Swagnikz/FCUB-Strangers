import React, { useState } from 'react';
import { Flag, X } from 'lucide-react';
import { Translations } from '../i18n';
import { ReportReason } from '../types';

interface ReportModalProps {
  t: Translations;
  onClose: () => void;
  onSubmit: (reason: ReportReason) => void;
}

const REASONS: ReportReason[] = [
  'spam_scam',
  'bot_ai',
  'harassment_abuse',
  'underage_unsafe',
];

export const ReportModal: React.FC<ReportModalProps> = ({
  t,
  onClose,
  onSubmit,
}) => {
  const [selected, setSelected] = useState<ReportReason>('spam_scam');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-[#131922] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="report-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                {t.reportModalTitle}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.reportModalDesc}
        </p>

        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            {t.reportReasonLabel}
          </legend>
          {REASONS.map((reason) => (
            <label
              key={reason}
              className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-colors ${
                selected === reason
                  ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/30 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E131B] text-slate-700 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <input
                type="radio"
                name="report_reason"
                value={reason}
                checked={selected === reason}
                onChange={() => setSelected(reason)}
                className="w-4 h-4 accent-rose-600 cursor-pointer"
              />
              <span className="text-sm font-medium">{t.reportReasons[reason]}</span>
            </label>
          ))}
        </fieldset>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={() => onSubmit(selected)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {t.submitReport}
          </button>
        </div>
      </div>
    </div>
  );
};
