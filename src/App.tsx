/**
 * ============================================================================
 * FIREBASE CONFIGURATION (Realtime Database)
 * ============================================================================
 * Paste your Firebase project's web app keys below to enable live multi-user
 * 1-on-1 matching and chat via Firebase Realtime Database.
 *
 * While these placeholder values remain unchanged, FCUB Strangers automatically
 * runs in built-in DEMO / SIMULATION mode so you can test the full experience
 * immediately without any external setup.
 * ============================================================================
 */
export const firebaseConfig: FirebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  databaseURL: 'https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChatView } from './components/ChatView';
import { FriendsModal } from './components/FriendsModal';
import { LobbyView } from './components/LobbyView';
import { ReportModal } from './components/ReportModal';
import { SearchingView } from './components/SearchingView';
import { translations } from './i18n';
import {
  ChatSessionController,
  isFirebaseConfigured,
  startMatchmakingSession,
} from './services/chatEngine';
import {
  AppView,
  ChatEndReason,
  ChatMessage,
  Department,
  FirebaseConfig,
  FriendRecord,
  Language,
  MatchMode,
  PartnerInfo,
  ReportReason,
  SavedChatRecord,
  ThemeMode,
} from './types';
import {
  addOrUpdateFriend,
  deleteSavedChatById,
  getOrCreateAnonId,
  getRemainingSavesToday,
  importFriendsBackupCode,
  loadFriends,
  loadPreferences,
  pruneAndLoadSavedChats,
  removeFriendById,
  saveChatTranscript,
  savePreference,
  updateFriendNickname,
} from './utils/storage';

export default function App() {
  const initialPrefs = useRef(loadPreferences()).current;
  const [myId] = useState<string>(() => getOrCreateAnonId());

  const [theme, setTheme] = useState<ThemeMode>(initialPrefs.theme);
  const [lang, setLang] = useState<Language>(initialPrefs.lang);
  const [department, setDepartment] = useState<Department>(initialPrefs.department);
  const [shareDepartment, setShareDepartment] = useState<boolean>(
    initialPrefs.shareDepartment,
  );
  const [matchMode, setMatchMode] = useState<MatchMode>(initialPrefs.matchMode);

  const [view, setView] = useState<AppView>('lobby');
  const [partner, setPartner] = useState<PartnerInfo | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [myFriendRequested, setMyFriendRequested] = useState(false);
  const [partnerFriendRequested, setPartnerFriendRequested] = useState(false);
  const [endReason, setEndReason] = useState<ChatEndReason>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [friends, setFriends] = useState<FriendRecord[]>(() => loadFriends());
  const [savedChats, setSavedChats] = useState<SavedChatRecord[]>(() =>
    pruneAndLoadSavedChats(),
  );
  const [remainingSaves, setRemainingSaves] = useState<number>(() =>
    getRemainingSavesToday(),
  );

  const [friendsModalTab, setFriendsModalTab] = useState<'friends' | 'saved' | null>(
    null,
  );
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [saveStatusMessage, setSaveStatusMessage] = useState<string | null>(null);

  const sessionRef = useRef<ChatSessionController | null>(null);
  const saveNoticeTimerRef = useRef<number | null>(null);
  const isDemoMode = !isFirebaseConfigured(firebaseConfig);
  const t = translations[lang];

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreference('THEME', theme);
  }, [theme]);

  // Sync HTML lang attribute
  useEffect(() => {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    savePreference('LANG', lang);
  }, [lang]);

  // Periodically prune expired 24h saved chats and clean up session on unload
  useEffect(() => {
    setSavedChats(pruneAndLoadSavedChats());
    setRemainingSaves(getRemainingSavesToday());

    const handleBeforeUnload = () => {
      sessionRef.current?.destroy();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      sessionRef.current?.destroy();
      if (saveNoticeTimerRef.current) {
        window.clearTimeout(saveNoticeTimerRef.current);
      }
    };
  }, []);

  // Automatically save mutual friend once both users send >=10 messages & agree
  useEffect(() => {
    if (!partner) return;
    const myCount = messages.filter((m) => m.senderId === myId).length;
    const partnerCount = messages.filter((m) => m.senderId !== myId).length;
    if (
      myCount >= 10 &&
      partnerCount >= 10 &&
      myFriendRequested &&
      partnerFriendRequested
    ) {
      const updated = addOrUpdateFriend({
        id: partner.id,
        department: partner.department,
        addedAt: Date.now(),
      });
      setFriends(updated);
    }
  }, [
    messages,
    myId,
    partner,
    myFriendRequested,
    partnerFriendRequested,
  ]);

  const showSaveToast = useCallback((msg: string) => {
    setSaveStatusMessage(msg);
    if (saveNoticeTimerRef.current) {
      window.clearTimeout(saveNoticeTimerRef.current);
    }
    saveNoticeTimerRef.current = window.setTimeout(() => {
      setSaveStatusMessage(null);
    }, 3500);
  }, []);

  const resetChatState = useCallback(() => {
    setPartner(null);
    setMessages([]);
    setPartnerTyping(false);
    setMyFriendRequested(false);
    setPartnerFriendRequested(false);
    setEndReason(null);
    setSaveStatusMessage(null);
    setReportModalOpen(false);
  }, []);

  const beginSearch = useCallback(() => {
    sessionRef.current?.destroy();
    sessionRef.current = null;
    resetChatState();
    setErrorBanner(null);
    setView('searching');

    const controller = startMatchmakingSession(
      firebaseConfig,
      {
        myId,
        department,
        shareDepartment,
        matchMode,
        language: lang,
      },
      {
        onMatched: (_roomId, matchedPartner) => {
          setPartner(matchedPartner);
          setMessages([]);
          setEndReason(null);
          setView('chat');
        },
        onMessagesChange: (nextMsgs) => {
          setMessages(nextMsgs);
        },
        onPartnerTyping: (typing) => {
          setPartnerTyping(typing);
        },
        onFriendRequestsChange: (mine, theirs) => {
          setMyFriendRequested(mine);
          setPartnerFriendRequested(theirs);
        },
        onRoomEnded: (endedByPartner) => {
          setPartnerTyping(false);
          setEndReason(endedByPartner ? 'ended_by_partner' : 'ended_by_me');
        },
        onError: (errMsg) => {
          setErrorBanner(errMsg);
          setView('lobby');
        },
      },
    );

    sessionRef.current = controller;
  }, [department, lang, matchMode, myId, resetChatState, shareDepartment]);

  const handleCancelSearch = useCallback(async () => {
    await sessionRef.current?.cancelSearch();
    sessionRef.current = null;
    resetChatState();
    setView('lobby');
  }, [resetChatState]);

  const handleSendMessage = useCallback((text: string) => {
    sessionRef.current?.sendMessage(text).catch(() => {});
  }, []);

  const handleTypingChange = useCallback((isTyping: boolean) => {
    sessionRef.current?.setTyping(isTyping);
  }, []);

  const handleRequestFriend = useCallback(() => {
    sessionRef.current?.sendFriendRequest().catch(() => {});
  }, []);

  const handleSaveChat = useCallback(() => {
    if (messages.length === 0) {
      showSaveToast(t.chatSaveEmpty);
      return;
    }
    const result = saveChatTranscript({
      partnerDepartment: partner?.department ?? null,
      messages: messages.map((m) => ({
        sender: m.senderId === myId ? 'me' : 'stranger',
        text: m.text,
        createdAt: m.createdAt,
      })),
    });
    setSavedChats(result.chats);
    setRemainingSaves(result.remainingToday);
    if (result.ok) {
      showSaveToast(
        `${t.chatSavedSuccess} (${result.remainingToday}/5 ${t.savesRemainingToday})`,
      );
    } else {
      showSaveToast(t.chatSaveLimitReached);
    }
  }, [messages, myId, partner, showSaveToast, t]);

  const handleEndChat = useCallback(async () => {
    await sessionRef.current?.endChat();
    sessionRef.current = null;
    setPartnerTyping(false);
    setEndReason('ended_by_me');
  }, []);

  const handleNewChat = useCallback(async () => {
    await sessionRef.current?.endChat();
    sessionRef.current = null;
    beginSearch();
  }, [beginSearch]);

  const handleBackToLobby = useCallback(() => {
    sessionRef.current?.destroy();
    sessionRef.current = null;
    resetChatState();
    setView('lobby');
  }, [resetChatState]);

  const handleSubmitReport = useCallback(
    async (reason: ReportReason) => {
      setReportModalOpen(false);
      await sessionRef.current?.submitReport(reason, messages);
      sessionRef.current = null;
      setPartnerTyping(false);
      setEndReason('reported');
    },
    [messages],
  );

  const handleChangeDepartment = (nextDept: Department) => {
    setDepartment(nextDept);
    savePreference('DEPT', nextDept);
    if (nextDept === 'Any' && matchMode === 'same') {
      setMatchMode('any');
      savePreference('MATCH_MODE', 'any');
    }
  };

  const handleChangeShareDept = (share: boolean) => {
    setShareDepartment(share);
    savePreference('SHARE_DEPT', String(share));
  };

  const handleChangeMatchMode = (mode: MatchMode) => {
    if (mode === 'same' && department === 'Any') return;
    setMatchMode(mode);
    savePreference('MATCH_MODE', mode);
  };

  const isAlreadyFriend = Boolean(
    partner && friends.some((f) => f.id === partner.id),
  );

  return (
    <>
      {errorBanner && view === 'lobby' && (
        <div
          role="alert"
          className="bg-rose-600 text-white text-xs sm:text-sm px-4 py-2.5 text-center flex items-center justify-center gap-3"
        >
          <span>{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="underline font-semibold cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      )}

      {view === 'lobby' && (
        <LobbyView
          t={t}
          lang={lang}
          theme={theme}
          department={department}
          shareDepartment={shareDepartment}
          matchMode={matchMode}
          friendsCount={friends.length}
          savedChatsCount={savedChats.length}
          isDemoMode={isDemoMode}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
          onToggleTheme={() =>
            setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
          }
          onChangeDepartment={handleChangeDepartment}
          onChangeShareDepartment={handleChangeShareDept}
          onChangeMatchMode={handleChangeMatchMode}
          onStartChat={beginSearch}
          onOpenFriends={(tab) => setFriendsModalTab(tab)}
        />
      )}

      {view === 'searching' && (
        <SearchingView
          t={t}
          department={department}
          matchMode={matchMode}
          onCancel={handleCancelSearch}
        />
      )}

      {view === 'chat' && partner && (
        <ChatView
          t={t}
          myId={myId}
          partner={partner}
          messages={messages}
          partnerTyping={partnerTyping}
          myFriendRequested={myFriendRequested}
          partnerFriendRequested={partnerFriendRequested}
          isAlreadyFriend={isAlreadyFriend}
          endReason={endReason}
          saveStatusMessage={saveStatusMessage}
          onSendMessage={handleSendMessage}
          onTypingChange={handleTypingChange}
          onRequestFriend={handleRequestFriend}
          onSaveChat={handleSaveChat}
          onOpenReport={() => setReportModalOpen(true)}
          onNewChat={handleNewChat}
          onEndChat={handleEndChat}
          onBackToLobby={handleBackToLobby}
        />
      )}

      {friendsModalTab && (
        <FriendsModal
          t={t}
          myAnonId={myId}
          initialTab={friendsModalTab}
          friends={friends}
          savedChats={savedChats}
          remainingSavesToday={remainingSaves}
          onClose={() => setFriendsModalTab(null)}
          onRemoveFriend={(id) => setFriends(removeFriendById(id))}
          onUpdateNickname={(id, nickname) =>
            setFriends(updateFriendNickname(id, nickname))
          }
          onRestoreBackupCode={(code) => {
            const res = importFriendsBackupCode(code);
            if (res.ok) setFriends(res.friends);
            return res.ok;
          }}
          onDeleteSavedChat={(id) => setSavedChats(deleteSavedChatById(id))}
        />
      )}

      {reportModalOpen && (
        <ReportModal
          t={t}
          onClose={() => setReportModalOpen(false)}
          onSubmit={handleSubmitReport}
        />
      )}
    </>
  );
}
