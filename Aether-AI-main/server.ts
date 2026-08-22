import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';
import dotenv from 'dotenv';

// Load env vars
dotenv.config();

import {
  getUserByEmail,
  getUserById,
  createUser,
  getConversations,
  createConversation,
  updateConversation,
  deleteConversation,
  getMessages,
  createMessage,
  getMemories,
  createMemory,
  deleteMemory,
  getSettings,
  updateSettings,
} from './server-db';

const app = express();
const PORT = 3000;

// Middleware for parsing JSON with a larger limit (for base64 attachments)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Shared Active Sessions (In-Memory session store token -> userId)
const SESSIONS = new Map<string, string>();

// Active Gemini instance
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Auth Middleware
function authenticate(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized. Missing token.' });
  }
  const token = authHeader.substring(7);
  const userId = SESSIONS.get(token);
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized. Invalid token.' });
  }
  req.userId = userId;
  next();
}

// --- AUTHENTICATION ENDPOINTS ---

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  try {
    const existing = getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const user = createUser(name, email, password);
    const token = crypto.randomUUID();
    SESSIONS.set(token, user.id);

    return res.json({ token, user });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Error registering user' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const { hashPassword } = require('./server-db');
    const incomingHash = hashPassword(password, email);
    if (user.passwordHash !== incomingHash) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = crypto.randomUUID();
    SESSIONS.set(token, user.id);

    const { passwordHash, ...userResponse } = user;
    return res.json({ token, user: userResponse });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Error logging in' });
  }
});

app.post('/api/auth/logout', authenticate, (req: any, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    SESSIONS.delete(token);
  }
  return res.json({ success: true });
});

app.get('/api/auth/me', authenticate, (req: any, res) => {
  try {
    const user = getUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { passwordHash, ...userResponse } = user as any;
    return res.json({ user: userResponse });
  } catch (err: any) {
    return res.status(500).json({ error: 'Error fetching user profile' });
  }
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = getUserByEmail(email);
  if (!user) {
    return res.status(404).json({ error: 'No user registered with this email' });
  }

  // Simulate password recovery token
  const resetToken = crypto.randomBytes(16).toString('hex');
  return res.json({
    success: true,
    message: 'Reset instructions generated successfully.',
    resetLink: `/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`,
  });
});

app.post('/api/auth/google', (req, res) => {
  const { name, email, googleId } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: 'Name and email are required for Google Auth' });
  }

  try {
    let user: any = getUserByEmail(email);
    if (!user) {
      // Auto-create Google user with random password
      const randomPassword = crypto.randomBytes(32).toString('hex');
      user = createUser(name, email, randomPassword);
    }

    const token = crypto.randomUUID();
    SESSIONS.set(token, user.id);

    const { passwordHash, ...userResponse } = user as any;
    return res.json({ token, user: userResponse });
  } catch (err: any) {
    return res.status(500).json({ error: 'Error with Google Authentication' });
  }
});

// --- CONVERSATION ENDPOINTS ---

app.get('/api/conversations', authenticate, (req: any, res) => {
  try {
    const list = getConversations(req.userId);
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching conversations' });
  }
});

app.post('/api/conversations', authenticate, (req: any, res) => {
  const { title, model } = req.body;
  try {
    const conv = createConversation(req.userId, title || 'New Chat', model || 'gemini-3.5-flash');
    return res.json(conv);
  } catch (err) {
    return res.status(500).json({ error: 'Error creating conversation' });
  }
});

app.put('/api/conversations/:id', authenticate, (req: any, res) => {
  const { id } = req.params;
  const { title, isPinned, isArchived, model } = req.body;

  try {
    const list = getConversations(req.userId);
    const belongsToUser = list.some((c) => c.id === id);
    if (!belongsToUser) {
      return res.status(403).json({ error: 'Forbidden. Conversation does not belong to user.' });
    }

    const updated = updateConversation(id, { title, isPinned, isArchived, model });
    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Error updating conversation' });
  }
});

app.delete('/api/conversations/:id', authenticate, (req: any, res) => {
  const { id } = req.params;
  try {
    const list = getConversations(req.userId);
    const belongsToUser = list.some((c) => c.id === id);
    if (!belongsToUser) {
      return res.status(403).json({ error: 'Forbidden. Conversation does not belong to user.' });
    }

    deleteConversation(id);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Error deleting conversation' });
  }
});

app.get('/api/conversations/:id/messages', authenticate, (req: any, res) => {
  const { id } = req.params;
  try {
    const list = getConversations(req.userId);
    const belongsToUser = list.some((c) => c.id === id);
    if (!belongsToUser) {
      return res.status(403).json({ error: 'Forbidden. Access denied.' });
    }

    const msgs = getMessages(id);
    return res.json(msgs);
  } catch (err) {
    return res.status(500).json({ error: 'Error retrieving messages' });
  }
});

// --- SETTINGS ENDPOINTS ---

app.get('/api/settings', authenticate, (req: any, res) => {
  try {
    const setts = getSettings(req.userId);
    return res.json(setts);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching settings' });
  }
});

app.post('/api/settings', authenticate, (req: any, res) => {
  try {
    const updated = updateSettings(req.userId, req.body);
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: 'Error saving settings' });
  }
});

// --- MEMORY ENDPOINTS ---

app.get('/api/memories', authenticate, (req: any, res) => {
  try {
    const list = getMemories(req.userId);
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching memories' });
  }
});

app.post('/api/memories', authenticate, (req: any, res) => {
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ error: 'Memory content is required' });
  }
  try {
    const mem = createMemory(req.userId, content);
    return res.json(mem);
  } catch (err) {
    return res.status(500).json({ error: 'Error creating memory' });
  }
});

app.delete('/api/memories/:id', authenticate, (req: any, res) => {
  const { id } = req.params;
  try {
    const list = getMemories(req.userId);
    const belongsToUser = list.some((m) => m.id === id);
    if (!belongsToUser) {
      return res.status(403).json({ error: 'Forbidden. Memory access denied.' });
    }

    deleteMemory(id);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Error deleting memory' });
  }
});

// --- FILE UPLOADS ENDPOINTS ---

app.post('/api/upload', authenticate, (req: any, res) => {
  const { fileName, fileType, base64Data, extractedText } = req.body;
  if (!fileName || !fileType || !base64Data) {
    return res.status(400).json({ error: 'FileName, fileType, and base64Data are required' });
  }

  try {
    // Generate an attachment ID
    const attachmentId = crypto.randomUUID();
    // Return standard attachment structure. Since we use base64 data URIs for client display, we return it as is or build local links.
    // For simplicity, we can store and return the base64 URI directly.
    return res.json({
      id: attachmentId,
      fileName,
      fileType,
      fileUrl: base64Data, // Data URL
      extractedText: extractedText || '',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error handling file upload' });
  }
});

// --- MESSAGE TRIM AND EDIT ENDPOINT ---

app.post('/api/conversations/:id/messages/trim', authenticate, (req: any, res) => {
  const { id } = req.params;
  const { messageId, newContent } = req.body;

  try {
    const list = getConversations(req.userId);
    const belongsToUser = list.some((c) => c.id === id);
    if (!belongsToUser) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const fs = require('fs');
    const path = require('path');
    const DB_FILE = path.join(process.cwd(), 'data', 'db.json');
    const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));

    // Find the target message
    const targetMsg = db.messages.find((m: any) => m.id === messageId && m.conversationId === id);
    if (!targetMsg) {
      return res.status(404).json({ error: 'Message not found' });
    }

    const targetTime = new Date(targetMsg.createdAt).getTime();

    // Delete any messages created AFTER the target message
    db.messages = db.messages.filter((m: any) => {
      if (m.conversationId !== id) return true;
      return new Date(m.createdAt).getTime() <= targetTime;
    });

    // Optionally update the target message content (for edits)
    if (newContent) {
      const idx = db.messages.findIndex((m: any) => m.id === messageId);
      if (idx !== -1) {
        db.messages[idx].content = newContent;
      }
    }

    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Error trimming messages' });
  }
});


app.post('/api/chat/stream', authenticate, async (req: any, res) => {
  // Setup SSE Headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (event: string, data: any) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const { conversationId, content, attachments = [], webSearchEnabled = false, model = 'gemini-3.5-flash' } = req.body;

  if (!conversationId || (!content && attachments.length === 0)) {
    sendEvent('error', { error: 'ConversationId and either content or attachments are required.' });
    return res.end();
  }

  try {
    // 1. Save user message to database
    const userMsg = createMessage({
      conversationId,
      role: 'user',
      content,
      attachments,
      webSearchEnabled,
    });

    // Send user message confirmation back to the client immediately
    sendEvent('userMessage', userMsg);

    // 2. Fetch full conversation history to feed to Gemini
    const history = getMessages(conversationId);
    const settings = getSettings(req.userId);
    const memories = getMemories(req.userId);

    // 3. Auto extract preferences/memories
    const memoryStrings = memories.map((m) => `- ${m.content}`).join('\n');

    // 4. Build custom system instructions incorporating memory and user preferences
    const systemInstruction = `You are a modern, highly responsive, and exceptionally intelligent AI Chatbot.
Your UI looks stunning, clean, and minimalist.

Please follow these persona instructions:
- Language Preference: ${settings.language || 'English'}
- Custom Instructions: ${settings.customInstructions || 'None provided'}
- Response Style Preference: ${settings.preferredStyle || 'detailed'} (creative, detailed, or concise)

Registered memories of user preferences:
${memoryStrings || 'No recorded memories yet. If the user explicitly asks you to remember something, write back normally acknowledging it.'}

If the user asks you to write code, please provide code blocks with the programming language specified clearly (e.g., \`\`\`typescript ... \`\`\`).
If the user asks to generate an image: Gemini 3.5 series model is excellent at responding. If you need to generate an image from the user's prompt, add a special tag like "IMAGE_GEN: [prompt details here]" at the start or end of your text and explain you are generating an image. (We will handle rendering it client-side if the model wants or we will trigger real image generation if image-generation model is selected).
`;

    // 5. Structure the contents history for Gemini
    const contents: any[] = [];

    // Convert history messages into Gemini Content objects
    for (const msg of history) {
      const parts: any[] = [];

      // Append text content
      if (msg.content) {
        parts.push({ text: msg.content });
      }

      // Append attached files
      if (msg.attachments && msg.attachments.length > 0) {
        for (const attach of msg.attachments) {
          if (attach.fileType.startsWith('image/')) {
            // Send actual image base64 data to Gemini
            const base64Data = attach.fileUrl.split(';base64,')[1];
            if (base64Data) {
              parts.push({
                inlineData: {
                  mimeType: attach.fileType,
                  data: base64Data,
                },
              });
            }
          } else {
            // For documents (PDF, Word, CSV, TXT), we pass the extracted text as context
            parts.push({
              text: `[Attached Document "${attach.fileName}":\n${attach.extractedText || 'Empty or unreadable content.'}\n]`,
            });
          }
        }
      }

      if (parts.length > 0) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts,
        });
      }
    }

    // 6. Handle custom Image Generation vs Chat
    // If user selected an image model OR content explicitly asks to draw/generate an image
    const isImageRequest =
      model.includes('image') ||
      (content && /^\/imagine\b|^(generate|create|draw|make|show me) an? (image|painting|photo|drawing|picture|sketch|illustration|banner)\b/i.test(content.trim()));

    if (isImageRequest) {
      sendEvent('status', { status: 'Generating image...' });
      
      const imagePrompt = content.replace(/^\/imagine\s*/i, '').trim() || 'A beautiful digital painting';
      
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [{ text: imagePrompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: '1:1',
              imageSize: '1K',
            },
          },
        });

        let imageUrl = '';
        if (response.candidates?.[0]?.content?.parts) {
          for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
              imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
              break;
            }
          }
        }

        if (imageUrl) {
          const resultText = `Here is your generated image for: "${imagePrompt}"\n\n![Generated Image](${imageUrl})`;
          
          // Save assistant message with generated image
          const assistantMsg = createMessage({
            conversationId,
            role: 'assistant',
            content: resultText,
            isImageGeneration: true,
          });

          sendEvent('chunk', { text: resultText });
          sendEvent('messageComplete', assistantMsg);
        } else {
          throw new Error('No image payload returned from model');
        }
      } catch (imgError: any) {
        console.error('Image Generation Error:', imgError);
        
        // Fallback to text generation explaining the issue
        const fallbackText = `I tried to generate an image for "${imagePrompt}", but ran into an API limitation. Please check your developer billing or API key options. Let me know if there's anything else I can draw or write for you!`;
        const assistantMsg = createMessage({
          conversationId,
          role: 'assistant',
          content: fallbackText,
        });
        sendEvent('chunk', { text: fallbackText });
        sendEvent('messageComplete', assistantMsg);
      }
      
      sendEvent('done', {});
      return res.end();
    }

    // 7. General Chat Generation (Streaming)
    const config: any = {
      systemInstruction,
    };

    if (webSearchEnabled) {
      config.tools = [{ googleSearch: {} }];
    }

    // Call streaming API
    const responseStream = await ai.models.generateContentStream({
      model: model || 'gemini-3.5-flash',
      contents,
      config,
    });

    let fullText = '';
    let sources: any[] = [];

    for await (const chunk of responseStream) {
      const textChunk = chunk.text;
      if (textChunk) {
        fullText += textChunk;
        sendEvent('chunk', { text: textChunk });
      }

      // Check search grounding metadata
      const chunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        const extractedSources = chunks
          .filter((c: any) => c.web)
          .map((c: any) => ({
            title: c.web.title || 'Web Search Source',
            uri: c.web.uri || '',
          }));
        if (extractedSources.length > 0) {
          sources = [...sources, ...extractedSources];
        }
      }
    }

    // Smart Memory Extraction check (e.g. if the user says "remember my dog's name is Rex" or similar)
    if (content && /remember\s+(?:that\s+)?(.+)/i.test(content)) {
      const match = content.match(/remember\s+(?:that\s+)?(.+)/i);
      if (match && match[1]) {
        const extractedPreference = match[1].trim();
        // Check if not already stored
        const existing = getMemories(req.userId);
        if (!existing.some((m) => m.content.toLowerCase() === extractedPreference.toLowerCase())) {
          createMemory(req.userId, extractedPreference);
          sendEvent('memoryAdded', { content: extractedPreference });
        }
      }
    }

    // Deduplicate sources
    const uniqueSources = sources.filter(
      (src, index, self) => self.findIndex((s) => s.uri === src.uri) === index
    );

    // Save full response to database
    const assistantMsg = createMessage({
      conversationId,
      role: 'assistant',
      content: fullText,
      webSearchEnabled,
      webSearchSources: uniqueSources,
    });

    sendEvent('messageComplete', assistantMsg);
    sendEvent('done', {});
    res.end();
  } catch (err: any) {
    console.error('Streaming Chat Error:', err);
    sendEvent('error', { error: err.message || 'Error occurred during streaming.' });
    res.end();
  }
});

// --- CLIENT STATIC / VITE INTEGRATION ---

async function startServer() {
  // Vite integration in development, static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
