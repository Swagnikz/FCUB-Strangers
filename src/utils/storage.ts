import {
  Department,
  FriendRecord,
  Language,
  MatchMode,
  SavedChatRecord,
  ThemeMode,
} from '../types';

const KEYS = {
  ANON_ID: 'fcub_strangers_anon_id',
  THEME: 'fcub_strangers_theme',
  LANG: 'fcub_strangers_lang',
  DEPT: 'fcub_strangers_dept',
  SHARE_DEPT: 'fcub_strangers_share_dept',
  MATCH_MODE: 'fcub_strangers_match_mode',
  FRIENDS: 'fcub_strangers_friends',
  SAVED_CHATS: 'fcub_strangers_saved_chats',
  SAVE_QUOTA: 'fcub_strangers_save_quota',
};

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
export const MAX_SAVES_PER_DAY = 5;

function generateAnonId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `FCUB-${suffix}`;
}

export function getOrCreateAnonId(): string {
  try {
    const existing = localStorage.getItem(KEYS.ANON_ID);
    if (existing && /^FCUB-[A-Z0-9]{6}$/.test(existing)) {
      return existing;
    }
    const fresh = generateAnonId();
    localStorage.setItem(KEYS.ANON_ID, fresh);
    return fresh;
  } catch {
    return generateAnonId();
  }
}

export function loadPreferences(): {
  theme: ThemeMode;
  lang: Language;
  department: Department;
  shareDepartment: boolean;
  matchMode: MatchMode;
} {
  try {
    const savedTheme = localStorage.getItem(KEYS.THEME);
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const theme: ThemeMode =
      savedTheme === 'dark' || savedTheme === 'light'
        ? savedTheme
        : prefersDark
          ? 'dark'
          : 'light';

    const savedLang = localStorage.getItem(KEYS.LANG);
    const lang: Language = savedLang === 'bn' ? 'bn' : 'en';

    const savedDept = localStorage.getItem(KEYS.DEPT) as Department | null;
    const validDepts: Department[] = [
      'Any',
      'CSE',
      'EEE',
      'BBA',
      'English',
      'Law',
      'Agriculture',
    ];
    const department: Department =
      savedDept && validDepts.includes(savedDept) ? savedDept : 'Any';

    const shareRaw = localStorage.getItem(KEYS.SHARE_DEPT);
    const shareDepartment = shareRaw === null ? true : shareRaw === 'true';

    const matchRaw = localStorage.getItem(KEYS.MATCH_MODE);
    const matchMode: MatchMode =
      matchRaw === 'same' && department !== 'Any' ? 'same' : 'any';

    return { theme, lang, department, shareDepartment, matchMode };
  } catch {
    return {
      theme: 'light',
      lang: 'en',
      department: 'Any',
      shareDepartment: true,
      matchMode: 'any',
    };
  }
}

export function savePreference<K extends keyof typeof KEYS>(
  key: K,
  value: string,
): void {
  try {
    localStorage.setItem(KEYS[key], value);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadFriends(): FriendRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.FRIENDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FriendRecord =>
        item &&
        typeof item.id === 'string' &&
        typeof item.addedAt === 'number',
    );
  } catch {
    return [];
  }
}

export function saveFriends(friends: FriendRecord[]): void {
  try {
    localStorage.setItem(KEYS.FRIENDS, JSON.stringify(friends));
  } catch {
    // Ignore storage errors
  }
}

export function addOrUpdateFriend(record: FriendRecord): FriendRecord[] {
  const existing = loadFriends();
  const idx = existing.findIndex((f) => f.id === record.id);
  let next: FriendRecord[];
  if (idx >= 0) {
    next = [...existing];
    next[idx] = { ...existing[idx], ...record };
  } else {
    next = [record, ...existing];
  }
  saveFriends(next);
  return next;
}

export function removeFriendById(id: string): FriendRecord[] {
  const next = loadFriends().filter((f) => f.id !== id);
  saveFriends(next);
  return next;
}

export function updateFriendNickname(id: string, nickname: string): FriendRecord[] {
  const next = loadFriends().map((f) =>
    f.id === id ? { ...f, nickname: nickname.trim() || undefined } : f,
  );
  saveFriends(next);
  return next;
}

// UTF-8 safe Base64 helpers for Bangla + English backup codes
function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Utf8(b64Url: string): string {
  const padded = b64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const bin = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function exportFriendsBackupCode(
  myAnonId: string,
  friends: FriendRecord[],
): string {
  const payload = {
    v: 1,
    me: myAnonId,
    f: friends.map((item) => ({
      i: item.id,
      d: item.department,
      n: item.nickname || '',
      t: item.addedAt,
    })),
  };
  return `FCUB1:${toBase64Utf8(JSON.stringify(payload))}`;
}

export function importFriendsBackupCode(code: string): {
  ok: boolean;
  friends: FriendRecord[];
} {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith('FCUB1:')) {
      return { ok: false, friends: [] };
    }
    const encoded = trimmed.slice(6);
    const decoded = fromBase64Utf8(encoded);
    const parsed = JSON.parse(decoded);
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.f)) {
      return { ok: false, friends: [] };
    }
    const imported: FriendRecord[] = parsed.f
      .filter(
        (entry: { i?: unknown; t?: unknown }) =>
          typeof entry.i === 'string' && typeof entry.t === 'number',
      )
      .map(
        (entry: {
          i: string;
          d?: Department | null;
          n?: string;
          t: number;
        }) => ({
          id: entry.i,
          department: entry.d ?? null,
          nickname: entry.n ? String(entry.n).slice(0, 40) : undefined,
          addedAt: entry.t,
        }),
      );

    // Merge with existing friends without duplicates
    const current = loadFriends();
    const mergedMap = new Map<string, FriendRecord>();
    for (const f of current) mergedMap.set(f.id, f);
    for (const f of imported) {
      const existing = mergedMap.get(f.id);
      if (!existing) {
        mergedMap.set(f.id, f);
      } else if (f.nickname && !existing.nickname) {
        mergedMap.set(f.id, { ...existing, nickname: f.nickname });
      }
    }
    const merged = Array.from(mergedMap.values()).sort(
      (a, b) => b.addedAt - a.addedAt,
    );
    saveFriends(merged);
    return { ok: true, friends: merged };
  } catch {
    return { ok: false, friends: [] };
  }
}

// 24-hour Saved Chats + 5 saves/day limit
function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getRemainingSavesToday(): number {
  try {
    const raw = localStorage.getItem(KEYS.SAVE_QUOTA);
    if (!raw) return MAX_SAVES_PER_DAY;
    const parsed = JSON.parse(raw) as { date: string; count: number };
    if (parsed.date !== getTodayKey()) return MAX_SAVES_PER_DAY;
    return Math.max(0, MAX_SAVES_PER_DAY - (parsed.count || 0));
  } catch {
    return MAX_SAVES_PER_DAY;
  }
}

function incrementDailySaveQuota(): number {
  const today = getTodayKey();
  let count = 0;
  try {
    const raw = localStorage.getItem(KEYS.SAVE_QUOTA);
    if (raw) {
      const parsed = JSON.parse(raw) as { date: string; count: number };
      if (parsed.date === today) {
        count = parsed.count || 0;
      }
    }
    const nextCount = count + 1;
    localStorage.setItem(
      KEYS.SAVE_QUOTA,
      JSON.stringify({ date: today, count: nextCount }),
    );
    return Math.max(0, MAX_SAVES_PER_DAY - nextCount);
  } catch {
    return Math.max(0, MAX_SAVES_PER_DAY - 1);
  }
}

export function pruneAndLoadSavedChats(): SavedChatRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.SAVED_CHATS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    const valid = parsed.filter(
      (chat): chat is SavedChatRecord =>
        chat &&
        typeof chat.id === 'string' &&
        typeof chat.savedAt === 'number' &&
        now - chat.savedAt < TWENTY_FOUR_HOURS_MS &&
        Array.isArray(chat.messages),
    );
    if (valid.length !== parsed.length) {
      localStorage.setItem(KEYS.SAVED_CHATS, JSON.stringify(valid));
    }
    return valid.sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return [];
  }
}

export function saveChatTranscript(
  record: Omit<SavedChatRecord, 'id' | 'savedAt'>,
): {
  ok: boolean;
  remainingToday: number;
  chats: SavedChatRecord[];
} {
  const remaining = getRemainingSavesToday();
  const current = pruneAndLoadSavedChats();
  if (remaining <= 0) {
    return { ok: false, remainingToday: 0, chats: current };
  }
  const newEntry: SavedChatRecord = {
    ...record,
    id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    savedAt: Date.now(),
  };
  const next = [newEntry, ...current];
  try {
    localStorage.setItem(KEYS.SAVED_CHATS, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  const nextRemaining = incrementDailySaveQuota();
  return { ok: true, remainingToday: nextRemaining, chats: next };
}

export function deleteSavedChatById(id: string): SavedChatRecord[] {
  const next = pruneAndLoadSavedChats().filter((c) => c.id !== id);
  try {
    localStorage.setItem(KEYS.SAVED_CHATS, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}
