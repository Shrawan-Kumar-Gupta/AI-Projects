import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Volume2, VolumeX, Terminal, Shield, Sparkles, HelpCircle, ArrowRight } from 'lucide-react';
import { JarvisMessage } from '../types';

interface JarvisAssistantProps {
  selectedObjectId: string;
  onExecuteCommand: (command: string, args?: any) => void;
  onHighlightPart: (partId: string | null) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function JarvisAssistant({
  selectedObjectId,
  onExecuteCommand,
  onHighlightPart,
  isMuted,
  onToggleMute,
}: JarvisAssistantProps) {
  const [messages, setMessages] = useState<JarvisMessage[]>([
    {
      id: 'init',
      sender: 'jarvis',
      text: "SYSTEM ONLINE. Welcome to HoloVerse. I am JARVIS, your holographic systems assistant. Say 'Explode object' or ask me 'Why is the outer core liquid?' to begin investigation.",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Initialize Speech Synthesis
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
    }
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // JARVIS Speech Narrator (Paul Bettany style British voice synth fallback)
  const speakText = (text: string) => {
    if (isMuted || !synthRef.current) return;
    
    // Stop any current speaking
    synthRef.current.cancel();

    // Clean text of markdown characters before speaking
    const cleanText = text.replace(/[*_#`[\]()]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Attempt to locate a professional-sounding British or English voice
    const voices = synthRef.current.getVoices();
    const jarvisVoice = voices.find(v => 
      v.name.includes('Google UK English Male') || 
      v.name.includes('Microsoft Hazel') || 
      v.lang === 'en-GB' || 
      v.name.includes('Male')
    ) || voices[0];

    if (jarvisVoice) {
      utterance.voice = jarvisVoice;
    }
    
    utterance.rate = 1.05; // Slightly faster for clean pacing
    utterance.pitch = 0.95; // Deep, calm robotic pitch

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    currentUtteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  };

  // Web Speech API - Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript);
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      // Cancel speech before listening
      if (synthRef.current) {
        synthRef.current.cancel();
        setIsSpeaking(false);
      }
      recognitionRef.current?.start();
    }
  };

  // Visualizer Animation for JARVIS Holographic Core (Arc Reactor)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Pulse size based on speech state
      let pulse = 1.0;
      if (isSpeaking) {
        pulse = 1.0 + Math.sin(Date.now() * 0.015) * 0.15;
      } else if (isListening) {
        pulse = 1.0 + Math.sin(Date.now() * 0.025) * 0.08;
      } else {
        pulse = 1.0 + Math.sin(Date.now() * 0.003) * 0.04;
      }

      angle += isSpeaking ? 0.03 : 0.01;

      // Draw Rotating Holographic Rings
      ctx.lineWidth = 2;
      
      // Ring 1: Glowing outer dashboard ring
      ctx.strokeStyle = isListening ? 'rgba(239, 68, 68, 0.4)' : 'rgba(6, 182, 212, 0.3)';
      ctx.shadowBlur = 10;
      ctx.shadowColor = isListening ? '#ef4444' : '#06b6d4';
      ctx.beginPath();
      ctx.arc(cx, cy, 55 * pulse, angle, angle + Math.PI * 1.5);
      ctx.stroke();

      // Ring 2: Core segmented counter-rotating ticks
      ctx.strokeStyle = isListening ? 'rgba(239, 68, 68, 0.6)' : 'rgba(191, 0, 255, 0.5)';
      ctx.beginPath();
      ctx.arc(cx, cy, 45 * pulse, -angle * 1.5, -angle * 1.5 + Math.PI * 0.8);
      ctx.stroke();

      // Inner pulsating solid reactor core
      ctx.fillStyle = isListening 
        ? 'rgba(239, 68, 68, 0.85)' 
        : isSpeaking 
          ? 'rgba(6, 182, 212, 0.9)' 
          : 'rgba(6, 182, 212, 0.5)';
      ctx.shadowBlur = 15;
      ctx.shadowColor = isListening ? '#ef4444' : '#06b6d4';
      ctx.beginPath();
      ctx.arc(cx, cy, 18 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Audio waveform projection lines (radial rays radiating outward)
      if (isSpeaking || isListening) {
        const rayCount = 18;
        ctx.lineWidth = 1.5;
        for (let r = 0; r < rayCount; r++) {
          const rayAngle = (r / rayCount) * Math.PI * 2 + angle * 0.5;
          const length = (isSpeaking ? 15 + Math.random() * 25 : 8 + Math.random() * 10) * pulse;
          const startR = 60 * pulse;

          const x1 = cx + startR * Math.cos(rayAngle);
          const y1 = cy + startR * Math.sin(rayAngle);
          const x2 = cx + (startR + length) * Math.cos(rayAngle);
          const y2 = cy + (startR + length) * Math.sin(rayAngle);

          ctx.strokeStyle = isListening ? '#ef4444' : '#00f0ff';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isSpeaking, isListening]);

  // Command Parser for speech/text triggers
  const parseLocalCommand = (text: string): boolean => {
    const clean = text.toLowerCase().trim();

    // Mapping rules
    if (clean.includes('rotate left') || clean.includes('turn left')) {
      onExecuteCommand('rotate_left');
      triggerSystemResponse("Ajusting azimuth. Initiating leftward scan sequence.");
      return true;
    }
    if (clean.includes('rotate right') || clean.includes('turn right')) {
      onExecuteCommand('rotate_right');
      triggerSystemResponse("Ajusting azimuth. Initiating rightward scan sequence.");
      return true;
    }
    if (clean.includes('zoom in') || clean.includes('scale up') || clean.includes('magnify')) {
      onExecuteCommand('zoom_in');
      triggerSystemResponse("Magnifying grid coordinates. Zoom increased.");
      return true;
    }
    if (clean.includes('zoom out') || clean.includes('scale down')) {
      onExecuteCommand('zoom_out');
      triggerSystemResponse("Retracting projection scan. Zoom decreased.");
      return true;
    }
    if (clean.includes('explode object') || clean.includes('explode') || clean.includes('disassemble')) {
      onExecuteCommand('explode');
      triggerSystemResponse("Initiating internal explosive disassembly. Material structural layers split.");
      return true;
    }
    if (clean.includes('assemble object') || clean.includes('assemble') || clean.includes('combine')) {
      onExecuteCommand('assemble');
      triggerSystemResponse("Reassembling. Restoring composite material layers.");
      return true;
    }
    if (clean.includes('enable x-ray') || clean.includes('x-ray mode') || clean.includes('xray')) {
      onExecuteCommand('enable_xray');
      triggerSystemResponse("Enabling quantum X-Ray filter. Outer shell opacity set to 20 percent.");
      return true;
    }
    if (clean.includes('disable x-ray')) {
      onExecuteCommand('disable_xray');
      triggerSystemResponse("X-Ray filter deactivated. Solid surface render restored.");
      return true;
    }
    if (clean.includes('reset view') || clean.includes('reset') || clean.includes('stabilize')) {
      onExecuteCommand('reset');
      triggerSystemResponse("Recalibrating spatial grid. HUD tracking stabilized.");
      return true;
    }
    if (clean.includes('screenshot') || clean.includes('capture page') || clean.includes('take picture')) {
      onExecuteCommand('screenshot');
      triggerSystemResponse("4K diagnostic snapshot captured. PNG exported successfully.");
      return true;
    }

    // Direct object navigation
    if (clean.includes('open earth') || clean.includes('show earth') || clean.includes('planet earth')) {
      onExecuteCommand('select_object', 'earth');
      triggerSystemResponse("Initializing Earth structural diagnostic projection. High density mantle active.");
      return true;
    }
    if (clean.includes('open atom') || clean.includes('show atom') || clean.includes('carbon atom')) {
      onExecuteCommand('select_object', 'atom');
      triggerSystemResponse("Initializing Carbon-12 Bohr-Schrödinger electron orbital projection.");
      return true;
    }
    if (clean.includes('open heart') || clean.includes('show heart') || clean.includes('human heart')) {
      onExecuteCommand('select_object', 'heart');
      triggerSystemResponse("Establishing biological cardiac sync. Ventricles pumping at 72 hertz.");
      return true;
    }
    if (clean.includes('open dna') || clean.includes('show dna') || clean.includes('double helix')) {
      onExecuteCommand('select_object', 'dna');
      triggerSystemResponse("Decoding eukaryotic DNA double helix blueprint. Base pairings highlighted.");
      return true;
    }
    if (clean.includes('open solar system') || clean.includes('show solar system') || clean.includes('show space') || clean.includes('show planets')) {
      onExecuteCommand('select_object', 'solar_system');
      triggerSystemResponse("Initiating Helios Kepler-orbit planetary system scale map.");
      return true;
    }

    return false;
  };

  const triggerSystemResponse = (replyText: string, highlightId?: string) => {
    setMessages(prev => [
      ...prev,
      {
        id: `jarvis-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        sender: 'jarvis',
        text: replyText,
        timestamp: new Date(),
        highlightedPartId: highlightId,
      },
    ]);
    speakText(replyText);
  };

  // Connect to the server-side Gemini AI assistant API route!
  const queryGeminiAI = async (queryText: string) => {
    setIsTyping(true);
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: queryText,
          selectedObjectId,
        }),
      });

      if (!response.ok) {
        throw new Error("API failed");
      }

      const data = await response.json();
      
      setIsTyping(false);

      // Trigger highlight if suggested by JARVIS
      if (data.highlightPartId) {
        onHighlightPart(data.highlightPartId);
        // Turn on X-ray automatically if highlighting internal parts
        if (data.highlightPartId !== 'crust' && data.highlightPartId !== 'sugar_phosphate_backbone') {
          onExecuteCommand('enable_xray');
        }
      }

      // Check if JARVIS suggests any mechanical movements
      if (data.commandToTrigger) {
        onExecuteCommand(data.commandToTrigger, data.commandArg);
      }

      triggerSystemResponse(data.reply, data.highlightPartId);

    } catch (error) {
      console.error("Gemini Assistant query error:", error);
      setIsTyping(false);
      triggerSystemResponse("Apologies, command uplink sluggish. Connection failed. Let me assist you with standard local voice protocols.");
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMsg: JarvisMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // Check if it's a direct mechanical operating system voice command first
    const wasCommand = parseLocalCommand(textToSend);
    if (wasCommand) return;

    // If not a system mechanical command, forward to the Gemini AI server route
    await queryGeminiAI(textToSend);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/80 border border-cyan-500/30 rounded-xl overflow-hidden backdrop-blur-md shadow-2xl shadow-cyan-500/10">
      {/* Top Banner */}
      <div className="flex items-center justify-between px-4 py-3 bg-cyan-950/40 border-b border-cyan-500/20">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
            A.I. UPLINK MODULE
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[10px] text-emerald-400 font-bold uppercase">JARVIS-V3.5</span>
        </div>
      </div>

      {/* Center Visual Core Area */}
      <div className="flex flex-col items-center justify-center py-4 bg-radial from-cyan-950/20 to-slate-950/40 border-b border-cyan-500/10">
        <canvas ref={canvasRef} width={260} height={130} className="w-full h-[130px]" />
        
        <div className="flex items-center gap-4 mt-2">
          {/* Microphone Trigger */}
          <button
            onClick={toggleListening}
            className={`flex items-center justify-center p-3 rounded-full border transition-all duration-300 shadow-lg ${
              isListening
                ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse scale-105 shadow-red-500/20'
                : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/20 hover:scale-105 hover:shadow-cyan-500/20'
            }`}
            title={isListening ? "Listening... Click to stop" : "Activate voice control"}
          >
            <Mic className={`w-5 h-5 ${isListening ? 'animate-bounce' : ''}`} />
          </button>

          {/* Mute toggle button */}
          <button
            onClick={onToggleMute}
            className={`p-2.5 rounded-full border transition-all duration-300 ${
              isMuted
                ? 'bg-slate-800/80 border-slate-700 text-slate-500'
                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20'
            }`}
            title={isMuted ? "Unmute voice response" : "Mute voice response"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        <span className="font-mono text-[9px] text-cyan-500 uppercase tracking-widest mt-2">
          {isListening ? '>>> LISTENING VOICE COMMANDS <<<' : isSpeaking ? 'JARVIS NARRATING...' : 'READY FOR INPUT'}
        </span>
      </div>

      {/* Conversation Thread */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-cyan-500/20 scrollbar-track-transparent">
        {messages.map((msg, index) => (
          <div
            key={`${msg.id}-${index}`}
            className={`flex flex-col max-w-[90%] ${
              msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
            }`}
          >
            <span className="font-mono text-[9px] text-slate-500 mb-0.5 px-1">
              {msg.sender === 'user' ? 'GRID_OPERATOR' : 'JARVIS'}
            </span>
            <div
              className={`p-2.5 rounded-lg text-xs leading-relaxed border font-sans ${
                msg.sender === 'user'
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200 rounded-tr-none font-mono text-[11px]'
                  : 'bg-slate-900/90 border-cyan-500/20 text-slate-300 rounded-tl-none border-l-2 border-l-cyan-400'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex flex-col max-w-[80%] mr-auto items-start">
            <span className="font-mono text-[9px] text-slate-500 mb-0.5 px-1">JARVIS</span>
            <div className="p-3 bg-slate-900/90 border border-cyan-500/20 text-cyan-400 rounded-lg rounded-tl-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-100" />
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-200" />
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-300" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Manual Input Field */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="flex items-center gap-2 p-3 bg-cyan-950/20 border-t border-cyan-500/20"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask JARVIS (e.g., Explain Earth)..."
          className="flex-1 bg-slate-900/90 border border-cyan-500/30 rounded px-3 py-2 text-xs text-cyan-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
        />
        <button
          type="submit"
          className="p-2 bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-500/40 hover:border-cyan-400 text-cyan-400 hover:text-cyan-200 rounded transition-colors duration-200"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
