export interface User {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  isPinned: boolean;
  isArchived: boolean;
  model: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileType: string; // e.g. "image/png", "application/pdf", "text/plain"
  fileUrl: string; // data URI or local server path
  extractedText?: string; // Text content parsed for processing
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  attachments?: Attachment[];
  webSearchEnabled?: boolean;
  webSearchSources?: GroundingSource[];
  isImageGeneration?: boolean; // flag if this message resulted in an image gen
}

export interface Memory {
  id: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface UserSettings {
  language: string;
  theme: 'light' | 'dark' | 'system';
  accentColor: string; // e.g., "emerald", "blue", "violet", "amber", "rose"
  defaultModel: string;
  customInstructions: string;
  preferredStyle: 'concise' | 'detailed' | 'creative';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}
