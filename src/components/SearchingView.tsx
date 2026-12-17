import React from 'react';
import { Radio, X } from 'lucide-react';
import { Translations } from '../i18n';
import { Department, MatchMode } from '../types';

interface SearchingViewProps {
  t: Translations;
  department: Department;
  matchMode: MatchMode;
  onCancel: () => void;
}

export const SearchingView: React.FC<SearchingViewProps> = ({
  t,
  department,
  matchMode,
  onCancel,
}) => {
  const modeLabel =
    matchMode === 'same' && department !== 'Any'
      ? t.matchSameDept
      : t.matchAnyStudent;

  return (
    <div className="h-[100dvh] flex flex-col items-center justify-center px-6 bg-[#F8F9FA] dark:bg-[#0B0F14] text-[#111827] dark:text-[#F3F4F6]">
      <div className="w-full max-w-md flex flex-col items-center text-center space-y-8">
        {/* Smooth Pulsing Radar Animation */}
        <div className="relative w-28 h-28 flex items-center justify-center" aria-hidden="true">
          <span className="absolute inset-0 rounded-full border-2 border-teal-600/35 dark:border-teal-400/30 animate-radar-pulse" />
          <span className="absolute inset-0 rounded-full border-2 border-teal-600/25 dark:border-teal-400/20 animate-radar-pulse-delayed" />
          <div className="relative w-16 h-16 rounded-full bg-teal-700/10 dark:bg-teal-500/15 border border-teal-700/25 dark:border-teal-400/30 flex items-center justify-center">
            <Radio className="w-7 h-7 text-teal-700 dark:text-teal-400" />
          </div>
        </div>

        <div className="space-y-2.5">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
            {t.searchingTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.searchingSubtitle}
          </p>
        </div>

        {/* Selected Preferences (Clean Unboxed Metadata) */}
        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-center gap-2">
          <span className="font-medium text-slate-500 dark:text-slate-400">
            {t.matchingWith}:
          </span>
          <span className="font-semibold">{t.departments[department]}</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span className="font-semibold text-teal-700 dark:text-teal-400">
            {modeLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="min-h-[48px] min-w-[160px] px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131922] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>{t.cancelSearch}</span>
        </button>
      </div>
    </div>
  );
};
