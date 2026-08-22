import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Conversation, Message, Memory, UserSettings, Attachment } from './src/types';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

interface DbSchema {
  users: Array<User & { passwordHash: string }>;
  conversations: Array<Conversation>;
  messages: Array<Message>;
  memories: Array<Memory>;
  settings: Record<string, UserSettings>;
}

function ensureDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(
      DB_FILE,
      JSON.stringify(
        {
          users: [],
          conversations: [],
          messages: [],
          memories: [],
          settings: {},
        },
        null,
        2
      )
    );
  }
}

function readDb(): DbSchema {
  ensureDb();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database file, resetting:', error);
    const empty: DbSchema = {
      users: [],
      conversations: [],
      messages: [],
      memories: [],
      settings: {},
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2));
    return empty;
  }
}

function writeDb(data: DbSchema) {
  ensureDb();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing to database file:', error);
  }
}

// Password utility
export function hashPassword(password: string, email: string): string {
  // Use email as a salt for added security
  const salt = email.toLowerCase();
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

// User Actions
export function getUserByEmail(email: string) {
  const db = readDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserById(id: string) {
  const db = readDb();
  return db.users.find((u) => u.id === id);
}

export function createUser(name: string, email: string, passwordPlain: string): User {
  const db = readDb();
  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    throw new Error('Email already registered');
  }

  const id = crypto.randomUUID();
  const passwordHash = hashPassword(passwordPlain, email);
  const newUser = {
    id,
    name,
    email: email.toLowerCase(),
    profileImage: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
    createdAt: new Date().toISOString(),
  };

  db.users.push({ ...newUser, passwordHash });

  // Initialize default settings for this user
  db.settings[id] = {
    language: 'en',
    theme: 'system',
    accentColor: 'blue',
    defaultModel: 'gemini-3.5-flash',
    customInstructions: '',
    preferredStyle: 'detailed',
  };

  writeDb(db);
  return newUser;
}

// Conversation Actions
export function getConversations(userId: string): Conversation[] {
  const db = readDb();
  return db.conversations
    .filter((c) => c.userId === userId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function createConversation(userId: string, title: string, model: string): Conversation {
  const db = readDb();
  const newConv: Conversation = {
    id: crypto.randomUUID(),
    userId,
    title,
    isPinned: false,
    isArchived: false,
    model,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.conversations.push(newConv);
  writeDb(db);
  return newConv;
}

export function updateConversation(id: string, updates: Partial<Conversation>): Conversation {
  const db = readDb();
  const idx = db.conversations.findIndex((c) => c.id === id);
  if (idx === -1) {
    throw new Error('Conversation not found');
  }

  db.conversations[idx] = {
    ...db.conversations[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  writeDb(db);
  return db.conversations[idx];
}

export function deleteConversation(id: string) {
  const db = readDb();
  db.conversations = db.conversations.filter((c) => c.id !== id);
  // Also clean up messages associated with this conversation
  db.messages = db.messages.filter((m) => m.conversationId !== id);
  writeDb(db);
}

// Message Actions
export function getMessages(conversationId: string): Message[] {
  const db = readDb();
  return db.messages
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function createMessage(params: {
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: Attachment[];
  webSearchEnabled?: boolean;
  webSearchSources?: { title: string; uri: string }[];
  isImageGeneration?: boolean;
}): Message {
  const db = readDb();
  const newMessage: Message = {
    id: crypto.randomUUID(),
    conversationId: params.conversationId,
    role: params.role,
    content: params.content,
    createdAt: new Date().toISOString(),
    attachments: params.attachments || [],
    webSearchEnabled: params.webSearchEnabled || false,
    webSearchSources: params.webSearchSources || [],
    isImageGeneration: params.isImageGeneration || false,
  };

  db.messages.push(newMessage);

  // Update conversation updatedAt
  const convIdx = db.conversations.findIndex((c) => c.id === params.conversationId);
  if (convIdx !== -1) {
    db.conversations[convIdx].updatedAt = new Date().toISOString();
    // If conversation title is "New Chat", we can update it with a truncated version of the user message if it's the first message
    if (db.conversations[convIdx].title === 'New Chat' && params.role === 'user') {
      const truncated = params.content.slice(0, 35).trim() + (params.content.length > 35 ? '...' : '');
      db.conversations[convIdx].title = truncated || 'Chat';
    }
  }

  writeDb(db);
  return newMessage;
}

// Memory Actions
export function getMemories(userId: string): Memory[] {
  const db = readDb();
  return db.memories
    .filter((m) => m.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function createMemory(userId: string, content: string): Memory {
  const db = readDb();
  const newMemory: Memory = {
    id: crypto.randomUUID(),
    userId,
    content,
    createdAt: new Date().toISOString(),
  };

  db.memories.push(newMemory);
  writeDb(db);
  return newMemory;
}

export function deleteMemory(id: string) {
  const db = readDb();
  db.memories = db.memories.filter((m) => m.id !== id);
  writeDb(db);
}

// Settings Actions
export function getSettings(userId: string): UserSettings {
  const db = readDb();
  if (!db.settings[userId]) {
    db.settings[userId] = {
      language: 'en',
      theme: 'system',
      accentColor: 'blue',
      defaultModel: 'gemini-3.5-flash',
      customInstructions: '',
      preferredStyle: 'detailed',
    };
    writeDb(db);
  }
  return db.settings[userId];
}

export function updateSettings(userId: string, updates: Partial<UserSettings>): UserSettings {
  const db = readDb();
  if (!db.settings[userId]) {
    db.settings[userId] = {
      language: 'en',
      theme: 'system',
      accentColor: 'blue',
      defaultModel: 'gemini-3.5-flash',
      customInstructions: '',
      preferredStyle: 'detailed',
    };
  }

  db.settings[userId] = {
    ...db.settings[userId],
    ...updates,
  };

  writeDb(db);
  return db.settings[userId];
}
