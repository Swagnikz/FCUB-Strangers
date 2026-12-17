import { Department, Language, ReportReason } from './types';

export interface Translations {
  appName: string;
  subtitle: string;
  campusTag: string;
  demoModeNote: string;
  departmentLabel: string;
  shareDeptLabel: string;
  matchModeLabel: string;
  matchSameDept: string;
  matchAnyStudent: string;
  selectDeptForSameNotice: string;
  startChatting: string;
  yourFriends: string;
  savedChatsTab: string;
  safetyFooter: string;
  searchingTitle: string;
  searchingSubtitle: string;
  cancelSearch: string;
  matchingWith: string;
  stranger: string;
  you: string;
  messagesProgress: string;
  friendUnlockedReady: string;
  friendRequestSent: string;
  friendRequestPartnerSent: string;
  friendMutualSuccess: string;
  addFriend: string;
  waitingFriend: string;
  acceptFriend: string;
  friendsAddedBadge: string;
  report: string;
  saveChat: string;
  newChat: string;
  endChat: string;
  typingIndicator: string;
  inputPlaceholder: string;
  send: string;
  chatConnectedNotice: string;
  partnerLeftNotice: string;
  youLeftNotice: string;
  chatReportedNotice: string;
  startNewChatCta: string;
  backToLobby: string;
  safetyWarningTitle: string;
  safetyWarningPhone: string;
  safetyWarningEmail: string;
  safetyWarningLink: string;
  chatSavedSuccess: string;
  chatSaveLimitReached: string;
  chatSaveEmpty: string;
  savesRemainingToday: string;
  reportModalTitle: string;
  reportModalDesc: string;
  reportReasonLabel: string;
  submitReport: string;
  cancel: string;
  close: string;
  friendsModalTitle: string;
  noFriendsYet: string;
  noFriendsHint: string;
  backupCodeTitle: string;
  backupCodeDesc: string;
  copyBackupCode: string;
  copied: string;
  restoreCodePlaceholder: string;
  restoreButton: string;
  restoreSuccess: string;
  restoreInvalid: string;
  removeFriend: string;
  nicknamePlaceholder: string;
  saveNickname: string;
  addedOn: string;
  noSavedChatsYet: string;
  noSavedChatsHint: string;
  savedChatsAutoDelete: string;
  deleteSavedChat: string;
  copyTranscript: string;
  yourAnonId: string;
  departments: Record<Department, string>;
  reportReasons: Record<ReportReason, string>;
}

const en: Translations = {
  appName: 'FCUB Strangers',
  subtitle: 'First Capital University of Bangladesh · Anonymous Campus Chat',
  campusTag: 'Exclusively for FCUB Students',
  demoModeNote: 'Preview Mode active (add Firebase keys in App.tsx for live multi-user sync)',
  departmentLabel: 'Your Department (Optional)',
  shareDeptLabel: 'Show my department to stranger',
  matchModeLabel: 'Match Preference',
  matchSameDept: 'Same Department',
  matchAnyStudent: 'Any FCUB Student',
  selectDeptForSameNotice: 'Choose a specific department above to match within your department.',
  startChatting: 'Start Chatting',
  yourFriends: 'Your Friends',
  savedChatsTab: 'Saved Chats (24h)',
  safetyFooter: '18+ · Text only · Chats auto-delete when you leave · Be respectful',
  searchingTitle: 'Looking for another FCUB student...',
  searchingSubtitle: 'Connecting you anonymously with someone on campus.',
  cancelSearch: 'Cancel',
  matchingWith: 'Preference',
  stranger: 'Stranger',
  you: 'You',
  messagesProgress: 'Friend unlock',
  friendUnlockedReady: '10+ messages reached by both! You can now add each other as friends.',
  friendRequestSent: 'Friend request sent. Waiting for stranger to accept...',
  friendRequestPartnerSent: 'Stranger wants to add you as a campus friend!',
  friendMutualSuccess: 'You are now campus friends! Saved to Your Friends.',
  addFriend: 'Add Friend',
  waitingFriend: 'Requested',
  acceptFriend: 'Accept Friend',
  friendsAddedBadge: 'Friends',
  report: 'Report',
  saveChat: 'Save',
  newChat: 'New',
  endChat: 'End',
  typingIndicator: 'Stranger is typing...',
  inputPlaceholder: 'Type a message in English or বাংলা...',
  send: 'Send',
  chatConnectedNotice: 'Connected with an FCUB student. Say hello!',
  partnerLeftNotice: 'Stranger has left the chat.',
  youLeftNotice: 'You ended the chat.',
  chatReportedNotice: 'Report submitted and chat ended. Thank you for keeping FCUB Strangers safe.',
  startNewChatCta: 'Find New Stranger',
  backToLobby: 'Back to Lobby',
  safetyWarningTitle: 'Message blocked for your privacy',
  safetyWarningPhone: 'Bangladesh phone numbers cannot be shared in anonymous chat.',
  safetyWarningEmail: 'Email addresses cannot be shared to protect your anonymity.',
  safetyWarningLink: 'Links and social handles (URLs, t.me, wa.me) are blocked for safety.',
  chatSavedSuccess: 'Chat saved locally for 24 hours.',
  chatSaveLimitReached: 'Daily limit reached (5 saves/day). Oldest chats expire in 24h.',
  chatSaveEmpty: 'Send at least one message before saving.',
  savesRemainingToday: 'saves left today',
  reportModalTitle: 'Report Stranger',
  reportModalDesc: 'Submitting a report sends this conversation transcript for safety review and immediately ends the chat.',
  reportReasonLabel: 'Select a reason',
  submitReport: 'Submit Report & End Chat',
  cancel: 'Cancel',
  close: 'Close',
  friendsModalTitle: 'Your Friends',
  noFriendsYet: 'No campus friends saved yet',
  noFriendsHint: 'When both you and a stranger send at least 10 messages in a chat, you can mutually unlock and save each other here.',
  backupCodeTitle: 'Backup & Restore Code',
  backupCodeDesc: 'Export your friends list as a Backup Code to restore it on another browser or device.',
  copyBackupCode: 'Copy Backup Code',
  copied: 'Copied',
  restoreCodePlaceholder: 'Paste FCUB1:... backup code here',
  restoreButton: 'Restore',
  restoreSuccess: 'Friends list restored successfully!',
  restoreInvalid: 'Invalid backup code. Please check and try again.',
  removeFriend: 'Remove',
  nicknamePlaceholder: 'Add a note/name...',
  saveNickname: 'Save',
  addedOn: 'Added',
  noSavedChatsYet: 'No saved chats in the last 24 hours',
  noSavedChatsHint: 'Tap Save during a conversation to keep up to 5 transcripts per day for 24 hours.',
  savedChatsAutoDelete: 'Saved chats automatically delete after 24 hours.',
  deleteSavedChat: 'Delete',
  copyTranscript: 'Copy',
  yourAnonId: 'Your Anonymous ID',
  departments: {
    Any: 'Any Department',
    CSE: 'CSE (Computer Science)',
    EEE: 'EEE (Electrical Eng.)',
    BBA: 'BBA (Business Admin.)',
    English: 'English',
    Law: 'Law',
    Agriculture: 'Agriculture',
  },
  reportReasons: {
    spam_scam: 'Spam / Scam',
    bot_ai: 'Bot / AI',
    harassment_abuse: 'Harassment / Abuse',
    underage_unsafe: 'Underage / Unsafe',
  },
};

const bn: Translations = {
  appName: 'FCUB Strangers',
  subtitle: 'ফার্স্ট ক্যাপিটাল ইউনিভার্সিটি অব বাংলাদেশ · বেনামী ক্যাম্পাস চ্যাট',
  campusTag: 'শুধুমাত্র FCUB শিক্ষার্থীদের জন্য',
  demoModeNote: 'প্রিভিউ মোড চালু আছে (লাইভ মাল্টি-ইউজার চ্যাটের জন্য App.tsx-এ Firebase কী দিন)',
  departmentLabel: 'আপনার বিভাগ (ঐচ্ছিক)',
  shareDeptLabel: 'অপরিচিতকে আমার বিভাগ দেখান',
  matchModeLabel: 'ম্যাচিং পছন্দ',
  matchSameDept: 'একই বিভাগ',
  matchAnyStudent: 'যেকোনো FCUB শিক্ষার্থী',
  selectDeptForSameNotice: 'একই বিভাগে ম্যাচ করতে উপরে একটি নির্দিষ্ট বিভাগ নির্বাচন করুন।',
  startChatting: 'চ্যাট শুরু করুন',
  yourFriends: 'আপনার বন্ধুরা',
  savedChatsTab: 'সংরক্ষিত চ্যাট (২৪ ঘণ্টা)',
  safetyFooter: '১৮+ · শুধুমাত্র টেক্সট · চলে গেলে চ্যাট মুছে যাবে · সম্মানজনক আচরণ করুন',
  searchingTitle: 'অন্য একজন FCUB শিক্ষার্থী খোঁজা হচ্ছে...',
  searchingSubtitle: 'ক্যাম্পাসের কারো সাথে বেনামীভাবে যুক্ত করা হচ্ছে।',
  cancelSearch: 'বাতিল করুন',
  matchingWith: 'পছন্দ',
  stranger: 'অপরিচিত',
  you: 'আপনি',
  messagesProgress: 'ফ্রেন্ড আনলক',
  friendUnlockedReady: 'দুজনই ১০+ মেসেজ পাঠিয়েছেন! এখন একে অপরকে বন্ধু হিসেবে যোগ করতে পারবেন।',
  friendRequestSent: 'ফ্রেন্ড রিকোয়েস্ট পাঠানো হয়েছে। অপরিচিতের সম্মতির অপেক্ষায়...',
  friendRequestPartnerSent: 'অপরিচিত আপনাকে ক্যাম্পাস বন্ধু হিসেবে যোগ করতে চান!',
  friendMutualSuccess: 'আপনারা এখন ক্যাম্পাস বন্ধু! আপনার বন্ধুরা তালিকায় সংরক্ষিত হয়েছে।',
  addFriend: 'বন্ধু যোগ করুন',
  waitingFriend: 'অনুরোধকৃত',
  acceptFriend: 'গ্রহণ করুন',
  friendsAddedBadge: 'বন্ধু',
  report: 'রিপোর্ট',
  saveChat: 'সংরক্ষণ',
  newChat: 'নতুন',
  endChat: 'শেষ',
  typingIndicator: 'অপরিচিত লিখছেন...',
  inputPlaceholder: 'বাংলা বা ইংরেজিতে মেসেজ লিখুন...',
  send: 'পাঠান',
  chatConnectedNotice: 'একজন FCUB শিক্ষার্থীর সাথে যুক্ত হয়েছেন। হ্যালো বলুন!',
  partnerLeftNotice: 'অপরিচিত চ্যাট থেকে চলে গেছেন।',
  youLeftNotice: 'আপনি চ্যাট শেষ করেছেন।',
  chatReportedNotice: 'রিপোর্ট জমা দেওয়া হয়েছে এবং চ্যাট শেষ হয়েছে। নিরাপদ রাখার জন্য ধন্যবাদ।',
  startNewChatCta: 'নতুন শিক্ষার্থী খুঁজুন',
  backToLobby: 'লবিতে ফিরুন',
  safetyWarningTitle: 'গোপনীয়তার জন্য মেসেজ ব্লক করা হয়েছে',
  safetyWarningPhone: 'বেনামী চ্যাটে বাংলাদেশের ফোন নম্বর শেয়ার করা যাবে না।',
  safetyWarningEmail: 'আপনার পরিচয় গোপন রাখতে ইমেইল ঠিকানা শেয়ার করা যাবে না।',
  safetyWarningLink: 'নিরাপত্তার জন্য লিংক বা সোশ্যাল ইউআরএল (http, .com, t.me, wa.me) ব্লক করা হয়েছে।',
  chatSavedSuccess: 'চ্যাটটি ২৪ ঘণ্টার জন্য সংরক্ষণ করা হয়েছে।',
  chatSaveLimitReached: 'দৈনিক সীমা শেষ (দিনে সর্বোচ্চ ৫টি)। পুরনো চ্যাট ২৪ ঘণ্টায় মুছে যাবে।',
  chatSaveEmpty: 'সংরক্ষণ করার আগে অন্তত একটি মেসেজ পাঠান।',
  savesRemainingToday: 'টি সংরক্ষণ বাকি আছে আজ',
  reportModalTitle: 'অপরিচিতকে রিপোর্ট করুন',
  reportModalDesc: 'রিপোর্ট জমা দিলে নিরাপত্তার স্বার্থে এই কথোপকথনটি পর্যালোচনার জন্য পাঠানো হবে এবং চ্যাট শেষ হয়ে যাবে।',
  reportReasonLabel: 'একটি কারণ নির্বাচন করুন',
  submitReport: 'রিপোর্ট জমা দিন ও চ্যাট শেষ করুন',
  cancel: 'বাতিল',
  close: 'বন্ধ করুন',
  friendsModalTitle: 'আপনার বন্ধুরা',
  noFriendsYet: 'এখনো কোনো ক্যাম্পাস বন্ধু সংরক্ষিত নেই',
  noFriendsHint: 'দুজনই অন্তত ১০টি করে মেসেজ পাঠালে একে অপরকে বন্ধু হিসেবে এখানে সংরক্ষণ করতে পারবেন।',
  backupCodeTitle: 'ব্যাকআপ ও রিস্টোর কোড',
  backupCodeDesc: 'অন্য ডিভাইস বা ব্রাউজারে বন্ধুর তালিকা ফিরে পেতে আপনার ব্যাকআপ কোড কপি করে রাখুন।',
  copyBackupCode: 'ব্যাকআপ কোড কপি করুন',
  copied: 'কপি হয়েছে',
  restoreCodePlaceholder: 'এখানে FCUB1:... ব্যাকআপ কোড পেস্ট করুন',
  restoreButton: 'রিস্টোর করুন',
  restoreSuccess: 'বন্ধুর তালিকা সফলভাবে রিস্টোর হয়েছে!',
  restoreInvalid: 'ব্যাকআপ কোডটি সঠিক নয়। অনুগ্রহ করে যাচাই করে আবার চেষ্টা করুন।',
  removeFriend: 'মুছুন',
  nicknamePlaceholder: 'নোট বা ডাকনাম লিখুন...',
  saveNickname: 'সংরক্ষণ',
  addedOn: 'যোগ হয়েছে',
  noSavedChatsYet: 'গত ২৪ ঘণ্টায় কোনো সংরক্ষিত চ্যাট নেই',
  noSavedChatsHint: 'চ্যাট চলাকালীন সংরক্ষণ বাটনে চাপ দিলে দিনে সর্বোচ্চ ৫টি চ্যাট ২৪ ঘণ্টার জন্য থাকবে।',
  savedChatsAutoDelete: 'সংরক্ষিত চ্যাট ২৪ ঘণ্টা পর স্বয়ংক্রিয়ভাবে মুছে যায়।',
  deleteSavedChat: 'মুছুন',
  copyTranscript: 'কপি',
  yourAnonId: 'আপনার বেনামী আইডি',
  departments: {
    Any: 'যেকোনো বিভাগ',
    CSE: 'CSE (কম্পিউটার সায়েন্স)',
    EEE: 'EEE (ইলেকট্রিক্যাল ইঞ্জিনিয়ারিং)',
    BBA: 'BBA (ব্যবসায় প্রশাসন)',
    English: 'ইংরেজি (English)',
    Law: 'আইন (Law)',
    Agriculture: 'কৃষি (Agriculture)',
  },
  reportReasons: {
    spam_scam: 'স্প্যাম / প্রতারণা',
    bot_ai: 'বট / এআই',
    harassment_abuse: 'হয়রানি / গালিগালাজ',
    underage_unsafe: 'অপ্রাপ্তবয়স্ক / অনিরাপদ',
  },
};

export const translations: Record<Language, Translations> = { en, bn };
