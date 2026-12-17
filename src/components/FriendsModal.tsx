import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Translations } from '../i18n';
import { FriendRecord, SavedChatRecord } from '../types';
import { exportFriendsBackupCode } from '../utils/storage';

interface FriendsModalProps {
  t: Translations;
  myAnonId: string;
  initialTab: 'friends' | 'saved';
  friends: FriendRecord[];
  savedChats: SavedChatRecord[];
  remainingSavesToday: number;
  onClose: () => void;
  onRemoveFriend: (id: string) => void;
  onUpdateNickname: (id: string, nickname: string) => void;
  onRestoreBackupCode: (code: string) => boolean;
  onDeleteSavedChat: (id: string) => void;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const FriendsModal: React.FC<FriendsModalProps> = ({
  t,
  myAnonId,
  initialTab,
  friends,
  savedChats,
  remainingSavesToday,
  onClose,
  onRemoveFriend,
  onUpdateNickname,
  onRestoreBackupCode,
  onDeleteSavedChat,
}) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'saved'>(initialTab);
  const [copiedCode, setCopiedCode] = useState(false);
  const [restoreInput, setRestoreInput] = useState('');
  const [restoreFeedback, setRestoreFeedback] = useState<'success' | 'error' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nicknameDraft, setNicknameDraft] = useState('');
  const [copiedChatId, setCopiedChatId] = useState<string | null>(null);

  const backupCode = exportFriendsBackupCode(myAnonId, friends);

  const handleCopyBackup = async () => {
    try {
      await navigator.clipboard.writeText(backupCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleRestore = () => {
    if (!restoreInput.trim()) return;
    const ok = onRestoreBackupCode(restoreInput);
    setRestoreFeedback(ok ? 'success' : 'error');
    if (ok) {
      setRestoreInput('');
    }
  };

  const handleCopyTranscript = async (chat: SavedChatRecord) => {
    const lines = chat.messages.map(
      (m) => `[${m.sender === 'me' ? t.you : t.stranger}] ${m.text}`,
    );
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedChatId(chat.id);
      setTimeout(() => setCopiedChatId(null), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="friends-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[88dvh] flex flex-col bg-white dark:bg-[#131922] border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2
              id="friends-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              {activeTab === 'friends' ? t.friendsModalTitle : t.savedChatsTab}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
              {t.yourAnonId}: {myAnonId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="px-5 pt-3">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0F14] border border-slate-200/70 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('friends')}
              className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'friends'
                  ? 'bg-white dark:bg-[#1B2432] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.yourFriends} ({friends.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'saved'
                  ? 'bg-white dark:bg-[#1B2432] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.savedChatsTab} ({savedChats.length})
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {activeTab === 'friends' ? (
            <>
              {/* Friends List */}
              {friends.length === 0 ? (
                <div className="py-8 px-4 text-center space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  <Users className="w-7 h-7 mx-auto text-slate-400 dark:text-slate-500" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {t.noFriendsYet}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                    {t.noFriendsHint}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {friends.map((friend) => (
                    <li
                      key={friend.id}
                      className="p-3.5 bg-slate-50/40 dark:bg-[#0E131B]/50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                            <span className="truncate">
                              {friend.nickname || friend.id}
                            </span>
                            {friend.department && (
                              <>
                                <span className="text-slate-400">·</span>
                                <span className="text-xs font-medium text-teal-700 dark:text-teal-400">
                                  {friend.department}
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                            {friend.id} · {t.addedOn} {formatDate(friend.addedAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(friend.id);
                              setNicknameDraft(friend.nickname || '');
                            }}
                            className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {t.saveNickname}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFriend(friend.id)}
                            aria-label={t.removeFriend}
                            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {editingId === friend.id && (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={nicknameDraft}
                            maxLength={40}
                            onChange={(e) => setNicknameDraft(e.target.value)}
                            placeholder={t.nicknamePlaceholder}
                            className="flex-1 min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F14] text-xs text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateNickname(friend.id, nicknameDraft);
                              setEditingId(null);
                            }}
                            className="min-h-[38px] px-3 rounded-lg bg-teal-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            {t.saveNickname}
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {/* Backup & Restore Section */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.backupCodeTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.backupCodeDesc}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={backupCode}
                    onFocus={(e) => e.target.select()}
                    className="flex-1 min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F14] text-xs font-mono-tabular text-slate-700 dark:text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={handleCopyBackup}
                    className="min-h-[42px] px-3.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.copyBackupCode}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={restoreInput}
                    onChange={(e) => {
                      setRestoreInput(e.target.value);
                      if (restoreFeedback) setRestoreFeedback(null);
                    }}
                    placeholder={t.restoreCodePlaceholder}
                    className="flex-1 min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F14] text-xs font-mono-tabular text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleRestore}
                    disabled={!restoreInput.trim()}
                    className="min-h-[42px] px-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.restoreButton}</span>
                  </button>
                </div>

                {restoreFeedback && (
                  <p
                    className={`text-xs font-medium ${
                      restoreFeedback === 'success'
                        ? 'text-teal-700 dark:text-teal-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {restoreFeedback === 'success'
                      ? t.restoreSuccess
                      : t.restoreInvalid}
                  </p>
                )}
              </div>
            </>
          ) : (
            /* Saved Chats (24h) Tab */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{t.savedChatsAutoDelete}</span>
                <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                  {remainingSavesToday}/5 {t.savesRemainingToday}
                </span>
              </div>

              {savedChats.length === 0 ? (
                <div className="py-8 px-4 text-center space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {t.noSavedChatsYet}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                    {t.noSavedChatsHint}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedChats.map((chat) => (
                    <div
                      key={chat.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E131B]/60 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                          <span>
                            {chat.partnerDepartment
                              ? `${t.stranger} · ${chat.partnerDepartment}`
                              : t.stranger}
                          </span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                            {formatDate(chat.savedAt)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyTranscript(chat)}
                            className="min-h-[34px] px-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedChatId === chat.id ? (
                              <Check className="w-3.5 h-3.5 text-teal-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedChatId === chat.id ? t.copied : t.copyTranscript}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSavedChat(chat.id)}
                            aria-label={t.deleteSavedChat}
                            className="min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="max-h-36 overflow-y-auto space-y-1 text-xs bg-white dark:bg-[#0B0F14] p-2.5 rounded-lg border border-slate-200/70 dark:border-slate-800/80">
                        {chat.messages.map((m, idx) => (
                          <p key={idx} className="leading-relaxed break-words">
                            <span
                              className={`font-semibold mr-1.5 ${
                                m.sender === 'me'
                                  ? 'text-teal-700 dark:text-teal-400'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {m.sender === 'me' ? t.you : t.stranger}:
                            </span>
                            <span className="text-slate-700 dark:text-slate-300">
                              {m.text}
                            </span>
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
