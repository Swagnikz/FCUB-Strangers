export type Department =
  | 'Any'
  | 'CSE'
  | 'EEE'
  | 'BBA'
  | 'English'
  | 'Law'
  | 'Agriculture';

export type MatchMode = 'any' | 'same';

export type Language = 'en' | 'bn';

export type ThemeMode = 'light' | 'dark';

export type AppView = 'lobby' | 'searching' | 'chat';

export type ChatEndReason = 'ended_by_me' | 'ended_by_partner' | 'reported' | null;

export type ReportReason =
  | 'spam_scam'
  | 'bot_ai'
  | 'harassment_abuse'
  | 'underage_unsafe';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: number;
}

export interface PartnerInfo {
  id: string;
  department: Department | null;
}

export interface FriendRecord {
  id: string;
  department: Department | null;
  nickname?: string;
  addedAt: number;
}

export interface SavedChatRecord {
  id: string;
  partnerDepartment: Department | null;
  savedAt: number;
  messages: Array<{
    sender: 'me' | 'stranger';
    text: string;
    createdAt: number;
  }>;
}

export interface RoomMeta {
  hostId: string;
  hostDept: Department | null;
  guestId?: string | null;
  guestDept?: Department | null;
  status: 'waiting' | 'active' | 'ended';
  endedBy?: string | null;
  createdAt: number;
}
