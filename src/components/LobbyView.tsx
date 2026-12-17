import React from 'react';
import {
  Bookmark,
  Globe,
  MessageSquareText,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { Translations } from '../i18n';
import { Department, Language, MatchMode, ThemeMode } from '../types';

interface LobbyViewProps {
  t: Translations;
  lang: Language;
  theme: ThemeMode;
  department: Department;
  shareDepartment: boolean;
  matchMode: MatchMode;
  friendsCount: number;
  savedChatsCount: number;
  isDemoMode: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onChangeDepartment: (dept: Department) => void;
  onChangeShareDepartment: (share: boolean) => void;
  onChangeMatchMode: (mode: MatchMode) => void;
  onStartChat: () => void;
  onOpenFriends: (tab: 'friends' | 'saved') => void;
}

const DEPARTMENTS: Department[] = [
  'Any',
  'CSE',
  'EEE',
  'BBA',
  'English',
  'Law',
  'Agriculture',
];

export const LobbyView: React.FC<LobbyViewProps> = ({
  t,
  lang,
  theme,
  department,
  shareDepartment,
  matchMode,
  friendsCount,
  savedChatsCount,
  isDemoMode,
  onToggleLang,
  onToggleTheme,
  onChangeDepartment,
  onChangeShareDepartment,
  onChangeMatchMode,
  onStartChat,
  onOpenFriends,
}) => {
  const sameDeptDisabled = department === 'Any';

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F8F9FA] dark:bg-[#0B0F14] text-[#111827] dark:text-[#F3F4F6] transition-colors duration-150">
      {/* Top Utility Bar */}
      <header className="w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#111720]/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <span className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0 text-slate-900 dark:text-white">
            {t.appName}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[40px] px-3 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#161E29] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>{lang === 'en' ? 'বাংলা' : 'English'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#161E29] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center shrink-0 cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Intro */}
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-wide text-teal-700 dark:text-teal-400">
              {t.campusTag}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.15] text-slate-900 dark:text-white [text-wrap:balance]">
              {t.appName}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
              {t.subtitle}
            </p>

            <div className="pt-2 space-y-2.5 text-sm text-slate-600 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800/80 max-w-md">
              <div className="flex items-start gap-2.5">
                <MessageSquareText className="w-4 h-4 mt-0.5 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>
                  {lang === 'en'
                    ? '1-on-1 real-time campus chat with full English & বাংলা support.'
                    : 'বাংলা ও ইংরেজিতে সরাসরি ১-অন-১ বেনামী ক্যাম্পাস চ্যাট।'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>
                  {lang === 'en'
                    ? 'Automatic privacy filter blocks phone numbers, emails, and links.'
                    : 'স্বয়ংক্রিয় নিরাপত্তা ফিল্টার ফোন নম্বর, ইমেইল ও লিংক ব্লক করে।'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="w-4 h-4 mt-0.5 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>
                  {lang === 'en'
                    ? 'Send 10 messages each to mutually unlock and save campus friends.'
                    : 'উভয় পক্ষ ১০টি করে মেসেজ পাঠালে বন্ধু হিসেবে সংরক্ষণ করতে পারবেন।'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Configurator Card */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#131922] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-sm space-y-6">
              {/* Department Selector */}
              <div className="space-y-2">
                <label
                  htmlFor="department-select"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  {t.departmentLabel}
                </label>
                <select
                  id="department-select"
                  value={department}
                  onChange={(e) => onChangeDepartment(e.target.value as Department)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0E131B] text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/40 focus:border-teal-600 transition-colors cursor-pointer"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {t.departments[dept]}
                    </option>
                  ))}
                </select>

                {department !== 'Any' && (
                  <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none min-h-[36px]">
                    <input
                      type="checkbox"
                      checked={shareDepartment}
                      onChange={(e) => onChangeShareDepartment(e.target.checked)}
                      className="w-4 h-4 rounded accent-teal-700 dark:accent-teal-500 cursor-pointer"
                    />
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t.shareDeptLabel}
                    </span>
                  </label>
                )}
              </div>

              {/* Matching Toggle */}
              <div className="space-y-2">
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t.matchModeLabel}
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-[#0B0F14] border border-slate-200/80 dark:border-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => onChangeMatchMode('any')}
                    className={`min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                      matchMode === 'any'
                        ? 'bg-white dark:bg-[#1B2432] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {t.matchAnyStudent}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMatchMode('same')}
                    disabled={sameDeptDisabled}
                    className={`min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate ${
                      sameDeptDisabled
                        ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                        : matchMode === 'same'
                          ? 'bg-white dark:bg-[#1B2432] text-slate-900 dark:text-white shadow-sm cursor-pointer'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer'
                    }`}
                  >
                    {t.matchSameDept}
                  </button>
                </div>
                {sameDeptDisabled && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.selectDeptForSameNotice}
                  </p>
                )}
              </div>

              {/* Primary CTA */}
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={onStartChat}
                  className="w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-semibold text-base transition-colors active:scale-[0.99] cursor-pointer"
                >
                  {t.startChatting}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenFriends('friends')}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-[#17202C] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                    <span className="truncate">
                      {t.yourFriends}
                      {friendsCount > 0 ? ` (${friendsCount})` : ''}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenFriends('saved')}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-[#17202C] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                    <span className="truncate">
                      {t.savedChatsTab}
                      {savedChatsCount > 0 ? ` (${savedChatsCount})` : ''}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Subtle Safety Footer */}
      <footer className="px-4 sm:px-6 py-4 text-center space-y-1.5 border-t border-slate-200/70 dark:border-slate-800/70">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t.safetyFooter}
        </p>
        {isDemoMode && (
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            {t.demoModeNote}
          </p>
        )}
      </footer>
    </div>
  );
};
