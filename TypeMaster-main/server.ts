/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing json bodies
app.use(express.json());

// Initialize Google GenAI client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn('GEMINI_API_KEY env variable is missing. AI typing analysis will fall back to mock suggestions.');
}

// Full-stack API endpoint for typing analysis
app.post('/api/analyze-typing', async (req, res) => {
  const { wpm, rawWpm, accuracy, duration, keystrokes, mistakesAtKey } = req.body;

  if (!ai) {
    // Elegant static fallback in case API key is missing
    return res.json({
      struggles: [
        mistakesAtKey && mistakesAtKey.length > 0 
          ? `Slightly high error rate on key(s): ${Array.from(new Set(mistakesAtKey)).slice(0, 3).join(', ').toUpperCase()}`
          : 'Minor consistency drops under peak speeds.'
      ],
      strengths: [
        `Maintained an excellent speed profile of ${wpm} WPM.`,
        `Solid accuracy level at ${accuracy}%.`
      ],
      suggestions: [
        'Practice structured beginner home row lessons to lock in finger posture.',
        'Slightly lower your speed threshold on double-letter words to raise precision.'
      ],
      summary: `Excellent drill run! You maintained a solid speed of ${wpm} WPM for ${duration} seconds. Focus on eliminating backspaces to save time.`
    });
  }

  try {
    const prompt = `Analyze this typing speed drill session and provide coaching insights:
      - Final typing speed: ${wpm} WPM
      - Raw speed (including errors): ${rawWpm} WPM
      - Accuracy: ${accuracy}%
      - Test duration: ${duration} seconds
      - Correct keystrokes: ${keystrokes?.correct || 0}
      - Incorrect keystrokes: ${keystrokes?.incorrect || 0}
      - Backspace corrections used: ${keystrokes?.backspaces || 0}
      - Mistyped letters: ${mistakesAtKey ? mistakesAtKey.join(', ') : 'none'}

      Identify the user's keystroke rhythms, hand-dominance issues, backspace overhead, and direct keys they struggle with. Return strengths, struggles, suggestions, and a summary.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an elite touch-typing performance coach. Provide highly professional, constructive, and hyper-targeted suggestions. Avoid generic boilerplate advice.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            struggles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 highly specific struggles based on mistyped keys or backspaces.'
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 key strengths.'
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 actionable training drills or suggestions.'
            },
            summary: {
              type: Type.STRING,
              description: 'A brief, motivational 1-2 sentence evaluation in coaching tone.'
            }
          },
          required: ['struggles', 'strengths', 'suggestions', 'summary']
        }
      }
    });

    const textOutput = response.text;
    if (textOutput) {
      return res.json(JSON.parse(textOutput));
    }
    throw new Error('Empty response from Gemini');
  } catch (error) {
    console.error('Gemini Typing Coach request failed:', error);
    res.status(500).json({ error: 'AI coaching failed' });
  }
});

// Configure Vite middleware or production static serving
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Running in development mode. Hooking Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Running in production mode. Serving static built assets...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TypeMaster AI backend running at http://localhost:${PORT}`);
  });
}

setupServer();
