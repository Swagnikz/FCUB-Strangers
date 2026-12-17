import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Flag,
  Power,
  RefreshCw,
  Send,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { Translations } from '../i18n';
import {
  ChatEndReason,
  ChatMessage,
  PartnerInfo,
} from '../types';
import { checkMessageSafety, SafetyViolation } from '../utils/safetyFilter';

interface ChatViewProps {
  t: Translations;
  myId: string;
  partner: PartnerInfo;
  messages: ChatMessage[];
  partnerTyping: boolean;
  myFriendRequested: boolean;
  partnerFriendRequested: boolean;
  isAlreadyFriend: boolean;
  endReason: ChatEndReason;
  saveStatusMessage: string | null;
  onSendMessage: (text: string) => void;
  onTypingChange: (isTyping: boolean) => void;
  onRequestFriend: () => void;
  onSaveChat: () => void;
  onOpenReport: () => void;
  onNewChat: () => void;
  onEndChat: () => void;
  onBackToLobby: () => void;
}

function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const ChatView: React.FC<ChatViewProps> = ({
  t,
  myId,
  partner,
  messages,
  partnerTyping,
  myFriendRequested,
  partnerFriendRequested,
  isAlreadyFriend,
  endReason,
  saveStatusMessage,
  onSendMessage,
  onTypingChange,
  onRequestFriend,
  onSaveChat,
  onOpenReport,
  onNewChat,
  onEndChat,
  onBackToLobby,
}) => {
  const [draft, setDraft] = useState('');
  const [safetyWarning, setSafetyWarning] = useState<SafetyViolation>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isEnded = endReason !== null;

  const mySentCount = messages.filter((m) => m.senderId === myId).length;
  const partnerSentCount = messages.filter((m) => m.senderId !== myId).length;
  const mutualProgress = Math.min(10, Math.min(mySentCount, partnerSentCount));
  const friendUnlocked = mySentCount >= 10 && partnerSentCount >= 10;
  const mutualFriends =
    isAlreadyFriend || (myFriendRequested && partnerFriendRequested);

  // Auto-scroll to latest message or typing indicator
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, partnerTyping, endReason]);

  // Clear typing indicator on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current);
      }
      onTypingChange(false);
    };
  }, [onTypingChange]);

  const handleDraftChange = (val: string) => {
    setDraft(val);
    if (safetyWarning) setSafetyWarning(null);

    if (isEnded) return;
    if (val.trim().length > 0) {
      onTypingChange(true);
      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = window.setTimeout(() => {
        onTypingChange(false);
      }, 1500);
    } else {
      onTypingChange(false);
    }
  };

  const attemptSend = () => {
    const trimmed = draft.trim();
    if (!trimmed || isEnded) return;

    const safety = checkMessageSafety(trimmed);
    if (!safety.allowed) {
      setSafetyWarning(safety.violation);
      return;
    }

    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
    }
    onTypingChange(false);
    onSendMessage(trimmed);
    setDraft('');
    setSafetyWarning(null);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      attemptSend();
    }
  };

  const getSafetyMessage = (violation: SafetyViolation): string => {
    if (violation === 'phone') return t.safetyWarningPhone;
    if (violation === 'email') return t.safetyWarningEmail;
    return t.safetyWarningLink;
  };

  const partnerTitle = partner.department
    ? `${t.stranger} · ${partner.department}`
    : t.stranger;

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-[#F8F9FA] dark:bg-[#0B0F14] text-[#111827] dark:text-[#F3F4F6]">
      {/* Fixed 100dvh Top Bar */}
      <header className="shrink-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111720]/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          {/* Left: Stranger label + live mutual counter */}
          <div className="min-w-0 flex items-center gap-2.5">
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              {partnerTitle}
            </span>
            <span
              className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0"
              title={`${t.you}: ${mySentCount} · ${t.stranger}: ${partnerSentCount}`}
            >
              {mutualProgress}/10
            </span>
          </div>

          {/* Right: Action Buttons (Compact on 375px, labeled on sm+) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenReport}
              disabled={isEnded}
              title={t.report}
              aria-label={t.report}
              className="min-h-[40px] min-w-[40px] sm:px-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Flag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.report}</span>
            </button>

            <button
              type="button"
              onClick={onSaveChat}
              title={t.saveChat}
              aria-label={t.saveChat}
              className="min-h-[40px] min-w-[40px] sm:px-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Bookmark className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.saveChat}</span>
            </button>

            <button
              type="button"
              onClick={onNewChat}
              title={t.newChat}
              aria-label={t.newChat}
              className="min-h-[40px] min-w-[40px] sm:px-2.5 rounded-lg text-xs font-medium text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.newChat}</span>
            </button>

            <button
              type="button"
              onClick={isEnded ? onBackToLobby : onEndChat}
              title={isEnded ? t.backToLobby : t.endChat}
              aria-label={isEnded ? t.backToLobby : t.endChat}
              className="min-h-[40px] min-w-[40px] sm:px-3 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Power className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {isEnded ? t.backToLobby : t.endChat}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Message Thread */}
      <main className="flex-1 overflow-y-auto px-3 sm:px-5 py-4">
        <div className="max-w-3xl mx-auto space-y-3">
          {/* Initial Connected System Note */}
          <div className="py-2 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.chatConnectedNotice}
            </p>
          </div>

          {/* Messages */}
          {messages.map((msg) => {
            const isMine = msg.senderId === myId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] sm:max-w-[72%] px-3.5 py-2.5 rounded-2xl text-[15px] leading-relaxed break-words whitespace-pre-wrap ${
                    isMine
                      ? 'bg-teal-700 dark:bg-teal-600 text-white rounded-br-sm'
                      : 'bg-white dark:bg-[#151D28] text-slate-900 dark:text-slate-100 border border-slate-200/90 dark:border-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 px-1 text-[11px] font-mono-tabular text-slate-400 dark:text-slate-500">
                  {formatTime(msg.createdAt)}
                </span>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {partnerTyping && !isEnded && (
            <div className="flex items-start">
              <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white dark:bg-[#151D28] border border-slate-200/90 dark:border-slate-800 inline-flex items-center gap-2">
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-typing-dot-1" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-typing-dot-2" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-typing-dot-3" />
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {t.typingIndicator}
                </span>
              </div>
            </div>
          )}

          {/* 10-Message Friend Unlock Callout */}
          {friendUnlocked && !isEnded && (
            <div className="my-3 p-3.5 rounded-xl border border-teal-600/25 dark:border-teal-500/30 bg-teal-50/70 dark:bg-teal-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-medium text-teal-950 dark:text-teal-100">
                {mutualFriends
                  ? t.friendMutualSuccess
                  : partnerFriendRequested && !myFriendRequested
                    ? t.friendRequestPartnerSent
                    : myFriendRequested
                      ? t.friendRequestSent
                      : t.friendUnlockedReady}
              </p>
              {mutualFriends ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300 shrink-0">
                  <UserCheck className="w-4 h-4" />
                  {t.friendsAddedBadge}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onRequestFriend}
                  disabled={myFriendRequested}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap transition-colors ${
                    myFriendRequested
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-default'
                      : 'bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white cursor-pointer'
                  }`}
                >
                  {myFriendRequested ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.waitingFriend}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>
                        {partnerFriendRequested ? t.acceptFriend : t.addFriend}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Chat Ended Banner */}
          {isEnded && (
            <div className="my-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131922] text-center space-y-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {endReason === 'reported'
                  ? t.chatReportedNotice
                  : endReason === 'ended_by_partner'
                    ? t.partnerLeftNotice
                    : t.youLeftNotice}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onNewChat}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t.startNewChatCta}
                </button>
                <button
                  type="button"
                  onClick={onBackToLobby}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors cursor-pointer"
                >
                  {t.backToLobby}
                </button>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Bottom Sticky Input Area */}
      <footer className="shrink-0 z-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-3xl mx-auto px-3 sm:px-5 py-2.5 space-y-2">
          {/* Save Status Feedback */}
          {saveStatusMessage && (
            <div className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2">
              <Bookmark className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
              <span>{saveStatusMessage}</span>
            </div>
          )}

          {/* Client-side Safety Filter Inline Warning */}
          {safetyWarning && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">{t.safetyWarningTitle}: </span>
                <span>{getSafetyMessage(safetyWarning)}</span>
              </div>
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={draft}
              disabled={isEnded}
              onChange={(e) => {
                handleDraftChange(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 112)}px`;
              }}
              onKeyDown={handleKeyDown}
              placeholder={t.inputPlaceholder}
              className="flex-1 min-h-[44px] max-h-[112px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F14] text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-teal-600/40 focus:border-teal-600 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={attemptSend}
              disabled={isEnded || draft.trim().length === 0}
              aria-label={t.send}
              className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t.send}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
