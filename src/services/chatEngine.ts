import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Database,
  getDatabase,
  onDisconnect,
  onValue,
  push,
  ref,
  remove,
  runTransaction,
  set,
  update,
} from 'firebase/database';
import {
  ChatMessage,
  Department,
  FirebaseConfig,
  Language,
  MatchMode,
  PartnerInfo,
  ReportReason,
  RoomMeta,
} from '../types';

export interface ChatSessionCallbacks {
  onMatched: (roomId: string, partner: PartnerInfo) => void;
  onMessagesChange: (messages: ChatMessage[]) => void;
  onPartnerTyping: (isTyping: boolean) => void;
  onFriendRequestsChange: (myRequested: boolean, partnerRequested: boolean) => void;
  onRoomEnded: (endedByPartner: boolean) => void;
  onError: (message: string) => void;
}

export interface MatchRequest {
  myId: string;
  department: Department;
  shareDepartment: boolean;
  matchMode: MatchMode;
  language: Language;
}

export interface ChatSessionController {
  mode: 'firebase' | 'demo';
  cancelSearch: () => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
  setTyping: (isTyping: boolean) => void;
  sendFriendRequest: () => Promise<void>;
  submitReport: (
    reason: ReportReason,
    messages: ChatMessage[],
  ) => Promise<void>;
  endChat: () => Promise<void>;
  destroy: () => void;
}

interface QueueEntry {
  hostId: string;
  hostDept: Department | null;
  roomId: string;
  createdAt: number;
}

export function isFirebaseConfigured(config: FirebaseConfig): boolean {
  const required = [
    config.apiKey,
    config.databaseURL,
    config.projectId,
    config.appId,
  ];
  return required.every(
    (val) =>
      typeof val === 'string' &&
      val.trim().length > 0 &&
      !val.includes('YOUR_') &&
      !val.includes('REPLACE_'),
  );
}

function getMatchKey(department: Department, matchMode: MatchMode): string {
  if (matchMode === 'same' && department !== 'Any') {
    return `dept_${department}`;
  }
  return 'any';
}

function getSharedDepartment(
  department: Department,
  shareDepartment: boolean,
): Department | null {
  if (department === 'Any' || !shareDepartment) return null;
  return department;
}

function getOrInitFirebaseDb(config: FirebaseConfig): Database {
  let app: FirebaseApp;
  const existing = getApps();
  if (existing.length > 0) {
    app = existing[0];
  } else {
    app = initializeApp(config);
  }
  return getDatabase(app);
}

export function startMatchmakingSession(
  config: FirebaseConfig,
  request: MatchRequest,
  callbacks: ChatSessionCallbacks,
): ChatSessionController {
  if (isFirebaseConfigured(config)) {
    return createFirebaseSession(config, request, callbacks);
  }
  return createDemoSession(request, callbacks);
}

// ============================================================================
// REAL FIREBASE REALTIME DATABASE ENGINE (Modular v10+ SDK)
// ============================================================================
function createFirebaseSession(
  config: FirebaseConfig,
  request: MatchRequest,
  callbacks: ChatSessionCallbacks,
): ChatSessionController {
  const db = getOrInitFirebaseDb(config);
  const matchKey = getMatchKey(request.department, request.matchMode);
  const sharedDept = getSharedDepartment(
    request.department,
    request.shareDepartment,
  );

  let destroyed = false;
  let activeRoomId: string | null = null;
  let activePartner: PartnerInfo | null = null;
  let isHost = false;
  let hasMatched = false;
  let hasEndedLocally = false;

  const unsubscribers: Array<() => void> = [];
  let queueCancelDisconnect: (() => Promise<void>) | null = null;
  let roomCancelDisconnect: (() => Promise<void>) | null = null;
  let typingCancelDisconnect: (() => Promise<void>) | null = null;

  const queueRef = ref(db, `queue/${matchKey}`);

  const cleanupListeners = () => {
    while (unsubscribers.length > 0) {
      const unsub = unsubscribers.pop();
      try {
        unsub?.();
      } catch {
        // Ignore cleanup errors
      }
    }
  };

  const attachRoomListeners = (roomId: string, partnerId: string) => {
    const roomMetaRef = ref(db, `rooms/${roomId}/meta`);
    const messagesRef = ref(db, `rooms/${roomId}/messages`);
    const partnerTypingRef = ref(db, `rooms/${roomId}/typing/${partnerId}`);
    const myTypingRef = ref(db, `rooms/${roomId}/typing/${request.myId}`);
    const friendReqRef = ref(db, `rooms/${roomId}/friendRequests`);

    const typingDisconnect = onDisconnect(myTypingRef);
    typingDisconnect.remove().catch(() => {});
    typingCancelDisconnect = () => typingDisconnect.cancel();

    const unsubMeta = onValue(roomMetaRef, (snap) => {
      if (destroyed) return;
      const meta = snap.val() as RoomMeta | null;
      if (!meta || meta.status === 'ended') {
        if (!hasEndedLocally && hasMatched) {
          hasEndedLocally = true;
          cleanupListeners();
          callbacks.onRoomEnded(meta?.endedBy !== request.myId);
        }
      }
    });
    unsubscribers.push(unsubMeta);

    const unsubMessages = onValue(messagesRef, (snap) => {
      if (destroyed) return;
      const raw = snap.val() as Record<string, Omit<ChatMessage, 'id'>> | null;
      if (!raw) {
        callbacks.onMessagesChange([]);
        return;
      }
      const list: ChatMessage[] = Object.entries(raw)
        .map(([id, msg]) => ({
          id,
          senderId: msg.senderId,
          text: msg.text,
          createdAt: msg.createdAt,
        }))
        .sort((a, b) => a.createdAt - b.createdAt);
      callbacks.onMessagesChange(list);
    });
    unsubscribers.push(unsubMessages);

    const unsubTyping = onValue(partnerTypingRef, (snap) => {
      if (destroyed) return;
      callbacks.onPartnerTyping(Boolean(snap.val()));
    });
    unsubscribers.push(unsubTyping);

    const unsubFriends = onValue(friendReqRef, (snap) => {
      if (destroyed) return;
      const val = (snap.val() as Record<string, boolean> | null) || {};
      callbacks.onFriendRequestsChange(
        Boolean(val[request.myId]),
        Boolean(val[partnerId]),
      );
    });
    unsubscribers.push(unsubFriends);
  };

  // Start atomic 1-on-1 matchmaking transaction
  (async () => {
    try {
      const candidateRoomId = `room_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      let claimedEntry: QueueEntry | null = null;
      let becameHost = false;

      const txResult = await runTransaction(queueRef, (current: QueueEntry | null) => {
        claimedEntry = null;
        becameHost = false;
        const isStale =
          current && typeof current.createdAt === 'number'
            ? Date.now() - current.createdAt > 120_000
            : true;

        if (!current || current.hostId === request.myId || isStale) {
          becameHost = true;
          return {
            hostId: request.myId,
            hostDept: sharedDept,
            roomId: candidateRoomId,
            createdAt: Date.now(),
          } satisfies QueueEntry;
        } else {
          claimedEntry = current;
          return null; // Atomically claim partner and clear queue node
        }
      });

      if (destroyed || !txResult.committed) {
        return;
      }

      if (becameHost) {
        isHost = true;
        activeRoomId = candidateRoomId;
        const roomRef = ref(db, `rooms/${candidateRoomId}`);
        const roomMetaRef = ref(db, `rooms/${candidateRoomId}/meta`);

        const qDisconnect = onDisconnect(queueRef);
        await qDisconnect.remove();
        queueCancelDisconnect = () => qDisconnect.cancel();

        const rDisconnect = onDisconnect(roomRef);
        await rDisconnect.remove();
        roomCancelDisconnect = () => rDisconnect.cancel();

        await set(roomMetaRef, {
          hostId: request.myId,
          hostDept: sharedDept,
          guestId: null,
          guestDept: null,
          status: 'waiting',
          createdAt: Date.now(),
        } satisfies RoomMeta);

        const unsubWait = onValue(roomMetaRef, async (snap) => {
          if (destroyed || hasMatched) return;
          const meta = snap.val() as RoomMeta | null;
          if (meta && meta.status === 'active' && meta.guestId) {
            hasMatched = true;
            activePartner = {
              id: meta.guestId,
              department: meta.guestDept ?? null,
            };
            await queueCancelDisconnect?.().catch(() => {});
            queueCancelDisconnect = null;
            unsubWait();
            callbacks.onMatched(candidateRoomId, activePartner);
            attachRoomListeners(candidateRoomId, activePartner.id);
          }
        });
        unsubscribers.push(unsubWait);
      } else if (claimedEntry) {
        const entry: QueueEntry = claimedEntry;
        isHost = false;
        activeRoomId = entry.roomId;
        hasMatched = true;
        activePartner = {
          id: entry.hostId,
          department: entry.hostDept ?? null,
        };

        const roomRef = ref(db, `rooms/${entry.roomId}`);
        const roomMetaRef = ref(db, `rooms/${entry.roomId}/meta`);

        const rDisconnect = onDisconnect(roomRef);
        await rDisconnect.remove();
        roomCancelDisconnect = () => rDisconnect.cancel();

        await update(roomMetaRef, {
          guestId: request.myId,
          guestDept: sharedDept,
          status: 'active',
        });

        callbacks.onMatched(entry.roomId, activePartner);
        attachRoomListeners(entry.roomId, activePartner.id);
      }
    } catch (err) {
      if (!destroyed) {
        callbacks.onError(
          err instanceof Error ? err.message : 'Matchmaking connection failed',
        );
      }
    }
  })();

  const clearQueueAndRoom = async () => {
    hasEndedLocally = true;
    cleanupListeners();

    await queueCancelDisconnect?.().catch(() => {});
    await roomCancelDisconnect?.().catch(() => {});
    await typingCancelDisconnect?.().catch(() => {});

    if (isHost && !hasMatched) {
      await runTransaction(queueRef, (current: QueueEntry | null) => {
        if (current && current.hostId === request.myId) {
          return null;
        }
        return current;
      }).catch(() => {});
    }

    if (activeRoomId) {
      const roomRef = ref(db, `rooms/${activeRoomId}`);
      const roomMetaRef = ref(db, `rooms/${activeRoomId}/meta`);
      if (hasMatched) {
        await update(roomMetaRef, {
          status: 'ended',
          endedBy: request.myId,
        }).catch(() => {});
        // Allow partner listener to observe 'ended', then remove room
        const roomToRemove = roomRef;
        setTimeout(() => {
          remove(roomToRemove).catch(() => {});
        }, 1200);
      } else {
        await remove(roomRef).catch(() => {});
      }
    }
  };

  return {
    mode: 'firebase',
    cancelSearch: async () => {
      destroyed = true;
      await clearQueueAndRoom();
    },
    sendMessage: async (text: string) => {
      if (!activeRoomId || destroyed || hasEndedLocally) return;
      const messagesRef = ref(db, `rooms/${activeRoomId}/messages`);
      const newMsgRef = push(messagesRef);
      await set(newMsgRef, {
        senderId: request.myId,
        text,
        createdAt: Date.now(),
      });
      await set(ref(db, `rooms/${activeRoomId}/typing/${request.myId}`), false).catch(
        () => {},
      );
    },
    setTyping: (isTyping: boolean) => {
      if (!activeRoomId || destroyed || hasEndedLocally) return;
      set(ref(db, `rooms/${activeRoomId}/typing/${request.myId}`), isTyping).catch(
        () => {},
      );
    },
    sendFriendRequest: async () => {
      if (!activeRoomId || destroyed || hasEndedLocally) return;
      await set(
        ref(db, `rooms/${activeRoomId}/friendRequests/${request.myId}`),
        true,
      );
    },
    submitReport: async (reason: ReportReason, messages: ChatMessage[]) => {
      if (!activeRoomId) return;
      const reportsRef = ref(db, 'reports');
      const newReportRef = push(reportsRef);
      await set(newReportRef, {
        roomId: activeRoomId,
        reporterId: request.myId,
        reportedId: activePartner?.id ?? 'unknown',
        reason,
        createdAt: Date.now(),
        transcript: messages.map((m) => ({
          senderId: m.senderId,
          text: m.text,
          createdAt: m.createdAt,
        })),
      });
      destroyed = true;
      await clearQueueAndRoom();
    },
    endChat: async () => {
      destroyed = true;
      await clearQueueAndRoom();
    },
    destroy: () => {
      if (!destroyed) {
        destroyed = true;
        clearQueueAndRoom().catch(() => {});
      }
    },
  };
}

// ============================================================================
// BUILT-IN DEMO / SIMULATION ENGINE (Runs automatically with placeholder keys)
// ============================================================================
const DEMO_OPENERS_EN = [
  'Hey! Fellow FCUB student here. How is your semester going?',
  'Assalamu Alaikum! Which batch are you from at FCUB?',
  'Hi there! Taking a break between classes. What are you up to?',
  'Hey! Nice to match with someone from campus. How was your week?',
];

const DEMO_OPENERS_BN = [
  'হাই! আমিও FCUB-এর শিক্ষার্থী। সেমিস্টার কেমন চলছে?',
  'আসসালামু আলাইকুম! আপনি কোন ব্যাচের?',
  'হ্যালো! ক্লাসের ফাঁকে একটু কথা বলছি। দিনকাল কেমন যাচ্ছে?',
];

const DEMO_REPLIES_EN = [
  'Haha totally relatable! Campus life gets pretty busy around midterms.',
  'Nice! Have you tried the tea near the campus gate lately?',
  'Honestly, assignments this semester are keeping everyone up late.',
  'That sounds great. Which courses are you enjoying most right now?',
  'True! By the way, are you preparing for any upcoming campus event or club activity?',
  'Same here! Always good to talk to someone at FCUB without any pressure.',
  'Wait, really? I feel like half of our department feels the exact same way.',
  'Totally agree. Have you checked out the library quiet corner recently?',
  'Nice talking to you! Looks like we are getting close to unlocking friend mode too.',
  'Haha yes! Once we both hit 10 messages we can actually save each other as campus friends.',
  'For sure! Glad we matched today.',
  'Let me know if you want to stay campus friends after 10 messages!',
];

const DEMO_REPLIES_BN = [
  'একদম ঠিক বলেছেন! মিডটার্মের সময় ক্যাম্পাস বেশ ব্যস্ত হয়ে যায়।',
  'দারুণ! ক্যাম্পাসের বাইরের চা-টা কি সম্প্রতি খেয়েছেন?',
  'সত্যি বলতে এই সেমিস্টারের অ্যাসাইনমেন্টগুলো বেশ চাপের।',
  'ভালো লাগলো শুনে! কোন কোর্সটা এখন সবচেয়ে ভালো লাগছে?',
  'একদম! চাপ ছাড়া ক্যাম্পাসের কারো সাথে কথা বলতে বেশ ভালো লাগে।',
  'হ্যাঁ, দুজন ১০টা করে মেসেজ পাঠালে আমরা বন্ধু হিসেবে সেভ হতে পারবো!',
  'দারুণ কথা বললেন। আজ কথা বলে খুব ভালো লাগছে।',
];

function containsBangla(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text);
}

function createDemoSession(
  request: MatchRequest,
  callbacks: ChatSessionCallbacks,
): ChatSessionController {
  let destroyed = false;
  let ended = false;
  let matched = false;
  let myRequestedFriend = false;
  let partnerRequestedFriend = false;
  let replyIndex = 0;

  const timers: number[] = [];
  const messages: ChatMessage[] = [];

  const demoDepts: Department[] = ['CSE', 'EEE', 'BBA', 'English', 'Law', 'Agriculture'];
  const partnerDept: Department | null =
    request.matchMode === 'same' && request.department !== 'Any'
      ? request.department
      : Math.random() > 0.2
        ? demoDepts[Math.floor(Math.random() * demoDepts.length)]
        : null;

  const partner: PartnerInfo = {
    id: `FCUB-SIM${Math.floor(100 + Math.random() * 900)}`,
    department: partnerDept,
  };
  const roomId = `demo_room_${Date.now()}`;

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      if (!destroyed && !ended) fn();
    }, ms);
    timers.push(id);
  };

  const clearTimers = () => {
    while (timers.length > 0) {
      const id = timers.pop();
      if (id !== undefined) window.clearTimeout(id);
    }
  };

  const pushPartnerMessage = (text: string) => {
    if (destroyed || ended) return;
    callbacks.onPartnerTyping(false);
    messages.push({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      senderId: partner.id,
      text,
      createdAt: Date.now(),
    });
    callbacks.onMessagesChange([...messages]);
    maybeAutoAcceptFriend();
  };

  const maybeAutoAcceptFriend = () => {
    const myCount = messages.filter((m) => m.senderId === request.myId).length;
    const partnerCount = messages.filter((m) => m.senderId === partner.id).length;
    if (
      myCount >= 10 &&
      partnerCount >= 10 &&
      myRequestedFriend &&
      !partnerRequestedFriend
    ) {
      schedule(() => {
        partnerRequestedFriend = true;
        callbacks.onFriendRequestsChange(myRequestedFriend, partnerRequestedFriend);
      }, 1100);
    }
  };

  // Simulate realistic matchmaking delay (1.5s)
  schedule(() => {
    matched = true;
    callbacks.onMatched(roomId, partner);

    // Partner starts typing shortly after match
    schedule(() => {
      callbacks.onPartnerTyping(true);
      schedule(() => {
        const useBn = request.language === 'bn';
        const pool = useBn ? DEMO_OPENERS_BN : DEMO_OPENERS_EN;
        const opener = pool[Math.floor(Math.random() * pool.length)];
        pushPartnerMessage(opener);
      }, 1100);
    }, 650);
  }, 1500);

  return {
    mode: 'demo',
    cancelSearch: async () => {
      destroyed = true;
      ended = true;
      clearTimers();
    },
    sendMessage: async (text: string) => {
      if (!matched || destroyed || ended) return;
      messages.push({
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        senderId: request.myId,
        text,
        createdAt: Date.now(),
      });
      callbacks.onMessagesChange([...messages]);

      // Simulate partner typing & replying naturally
      const replyInBangla = containsBangla(text) || request.language === 'bn';
      const thinkDelay = 550 + Math.floor(Math.random() * 450);
      const typeDuration = 900 + Math.floor(Math.random() * 700);

      schedule(() => {
        callbacks.onPartnerTyping(true);
        schedule(() => {
          const pool = replyInBangla ? DEMO_REPLIES_BN : DEMO_REPLIES_EN;
          const reply = pool[replyIndex % pool.length];
          replyIndex += 1;
          pushPartnerMessage(reply);
        }, typeDuration);
      }, thinkDelay);
    },
    setTyping: () => {
      // No-op in demo simulation
    },
    sendFriendRequest: async () => {
      if (!matched || destroyed || ended) return;
      myRequestedFriend = true;
      callbacks.onFriendRequestsChange(myRequestedFriend, partnerRequestedFriend);
      maybeAutoAcceptFriend();
    },
    submitReport: async (_reason: ReportReason, _msgs: ChatMessage[]) => {
      ended = true;
      destroyed = true;
      clearTimers();
      callbacks.onPartnerTyping(false);
    },
    endChat: async () => {
      ended = true;
      destroyed = true;
      clearTimers();
      callbacks.onPartnerTyping(false);
    },
    destroy: () => {
      ended = true;
      destroyed = true;
      clearTimers();
    },
  };
}
