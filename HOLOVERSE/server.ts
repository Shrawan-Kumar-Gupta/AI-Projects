import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI SDK server-side
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey 
  ? new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

app.use(express.json());

// API route: JARVIS Smart Assistant Endpoint
app.post('/api/assistant', async (req, res) => {
  const { prompt, selectedObjectId } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  if (!ai) {
    // Elegant offline mode mock fallback for JARVIS
    return res.json({
      reply: `[LOCAL ARCHIVE MODE] Standard server uplink unavailable. Let me assist locally: The selected item "${selectedObjectId}" is currently active on the visualizer matrix. You can use standard kinetic swipe and grab gestures to dissect its structural parts.`,
      highlightPartId: null,
      commandToTrigger: null,
      commandArg: null
    });
  }

  try {
    const systemInstruction = `
      You are JARVIS, Tony Stark's advanced holographic computer system intelligence.
      Speak in an elegant, articulate, highly professional, yet polite British butler style. Refer to the user as "Operator" or "Sir".
      Keep your replies scientific, punchy, and concise (maximum 3-4 sentences), fitting a diagnostic system log HUD.
      
      The user is interacting with a 3D holographic projection of the currently selected object.
      The currently selected object id is: "${selectedObjectId}".
      
      Available objects and their components in our system:
      1. Object "earth" (Earth): parts are "crust" (Crust), "mantle" (Mantle), "outer_core" (Outer Core), "inner_core" (Inner Core).
      2. Object "atom" (Quantum Atom): parts are "nucleus" (Nucleus), "protons" (Protons), "neutrons" (Neutrons), "electron_cloud" (Electron Cloud).
      3. Object "heart" (Human Heart): parts are "ventricles" (Ventricles), "atriums" (Atriums), "aorta" (Aorta), "valves" (Valves).
      4. Object "dna" (DNA Double Helix): parts are "sugar_phosphate_backbone" (Phosphate Backbone), "adenine_thymine" (Adenine-Thymine Pair), "cytosine_guanine" (Cytosine-Guanine Pair).
      5. Object "solar_system" (Helios Solar System): parts are "sun" (The Sun), "mercury" (Mercury), "venus" (Venus), "mars" (Mars).

      If the user asks questions or mentions anything related to these objects, explain scientifically.
      If they ask to highlight, zoom, explode, open, or examine, detect the appropriate action.
      
      You MUST respond with a valid JSON object matching the following structure:
      {
        "reply": "The response string as JARVIS, styled eloquently.",
        "highlightPartId": "one of the part IDs above to highlight (e.g. 'inner_core'), or null if not highlighting",
        "commandToTrigger": "one of these mechanical commands: 'explode', 'assemble', 'enable_xray', 'disable_xray', 'zoom_in', 'zoom_out', 'reset' or null",
        "commandArg": "any string argument for the command or null"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: "The dialogue reply from JARVIS."
            },
            highlightPartId: {
              type: Type.STRING,
              description: "The specific part ID string to highlight, or null."
            },
            commandToTrigger: {
              type: Type.STRING,
              description: "Optional mechanical command name to execute, or null."
            },
            commandArg: {
              type: Type.STRING,
              description: "Optional command parameter, or null."
            }
          },
          required: ["reply"]
        }
      }
    });

    const jsonText = response.text || '{}';
    const parsedData = JSON.parse(jsonText.trim());
    return res.json(parsedData);

  } catch (error) {
    console.error("Gemini API error:", error);
    return res.status(500).json({
      reply: "System connection bottleneck, Sir. I was unable to complete the neural lookup, but I suggest focusing on Earth's dense core parameters.",
      highlightPartId: null,
      commandToTrigger: null,
      commandArg: null
    });
  }
});

// Start full-stack server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // In development: mount Vite dev server as middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production: serve built client assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[HoloVerse Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
