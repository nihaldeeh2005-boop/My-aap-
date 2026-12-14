export type Language = 'hi' | 'en';

export type OutputLanguagePref = 'match' | 'hi' | 'en' | 'hinglish';

export type AppTab = 'home' | 'chat' | 'create' | 'projects' | 'profile';

export type CreateSubTab = 'tools' | 'photo' | 'image' | 'video';

export type CreatorToolId = 'captions' | 'hashtags' | 'scripts' | 'youtube_titles';

export type CreatorToneId = 'engaging' | 'professional' | 'casual' | 'inspiring';

export interface BackendStatus {
  loading: boolean;
  reachable: boolean;
  textAiReady: boolean;
  photoAnalysisReady: boolean;
  creatorToolsReady: boolean;
  imageAiReady: boolean;
  videoAiReady: boolean;
}

export interface ChatAttachment {
  type: 'image' | 'text';
  name: string;
  sizeLabel: string;
  mimeType: string;
  /** Data URL for images (compressed thumbnail/upload), or plain text content for text files */
  data: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  attachment?: ChatAttachment;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export type ProjectCategory = 'chat' | 'creator_tool' | 'photo_analysis' | 'note';

export interface SavedProject {
  id: string;
  title: string;
  category: ProjectCategory;
  content: string;
  meta?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  displayName: string;
  handle: string;
  bio: string;
  outputLanguage: OutputLanguagePref;
  compactMode: boolean;
}

export interface DailyCreditsState {
  dateKey: string;
  remaining: number;
  dailyLimit: number;
}

export interface CreatorToolResultItem {
  label: string;
  content: string;
  note?: string;
}

export interface ApiErrorResult {
  code: string;
  message: string;
  isSetupRequired: boolean;
}
