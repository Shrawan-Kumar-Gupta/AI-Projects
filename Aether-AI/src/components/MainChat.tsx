import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  Sparkles,
  ChevronDown,
  Lock,
  Share2,
  Trash2,
  Paperclip,
  Image as ImageIcon,
  Camera,
  Mic,
  MicOff,
  Globe,
  Send,
  Square,
  AlertCircle,
  Code,
  BookOpen,
  Brain,
  HelpCircle,
  FileText,
  Lightbulb,
  Check,
  Video,
  X,
} from 'lucide-react';
import { Conversation, Message, Attachment, GroundingSource } from '../types';
import MessageItem from './MessageItem';

interface MainChatProps {
  conversation: Conversation | null;
  messages: Message[];
  isGenerating: boolean;
  onSendMessage: (params: {
    content: string;
    attachments: Attachment[];
    webSearchEnabled: boolean;
    model: string;
    isTempChat: boolean;
    onError?: (err: string) => void;
  }) => void;
  onStopGeneration: () => void;
  onClearHistory: () => void;
  onEditMessage: (messageId: string, newContent: string, onError?: (err: string) => void) => void;
  onRetryMessage: (messageId: string, onError?: (err: string) => void) => void;
  onRegenerateMessage: (messageId: string, onError?: (err: string) => void) => void;
  onSidebarToggle: () => void;
  userToken: string;
}

const MODEL_LIST = [
  { id: 'gemini-3.5-flash', name: 'Gemini 3.5 Flash', desc: 'Fast, balanced intelligence' },
  { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro', desc: 'Advanced reasoning & coding' },
  { id: 'gemini-3.1-flash-lite-image', name: 'Gemini Flash Image', desc: 'Text-to-Image Generation' },
];

const SUGGESTIONS = [
  { title: 'Build a website', desc: 'Create a responsive React layout with Tailwind CSS', icon: Code },
  { title: 'Explain a difficult topic', desc: 'Explain Quantum Computing to a ten-year-old child', icon: Brain },
  { title: 'Help me study', desc: 'Test my knowledge on basic data structures', icon: BookOpen },
  { title: 'Analyze a document', desc: 'Summarize key insights and find main patterns', icon: FileText },
  { title: 'Write code', desc: 'Write a Python script to automate a file sorter', icon: Code },
  { title: 'Brainstorm ideas', desc: 'Give me 10 innovative startup ideas using AI', icon: Lightbulb },
];

export default function MainChat({
  conversation,
  messages,
  isGenerating,
  onSendMessage,
  onStopGeneration,
  onClearHistory,
  onEditMessage,
  onRetryMessage,
  onRegenerateMessage,
  onSidebarToggle,
  userToken,
}: MainChatProps) {
  const [inputText, setInputText] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-3.5-flash');
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [isTempChat, setIsTempChat] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Voice States
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // Camera States
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-US';

        rec.onresult = (e: any) => {
          const text = e.results[0][0].transcript;
          setInputText((prev) => prev + (prev ? ' ' : '') + text);
          setIsListening(false);
        };

        rec.onerror = (e: any) => {
          console.error('Speech recognition error:', e);
          setIsListening(false);
          showToast('Speech Recognition failed. Try typing.', 'error');
        };

        rec.onend = () => {
          setIsListening(false);
        };

        setRecognition(rec);
      }
    }
  }, []);

  // Trigger auto scroll on message generation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  };

  const handleSend = () => {
    if (!inputText.trim() && attachments.length === 0) return;
    onSendMessage({
      content: inputText,
      attachments,
      webSearchEnabled,
      model: selectedModel,
      isTempChat,
      onError: (err) => {
        showToast(err, 'error');
      },
    });
    setInputText('');
    setAttachments([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleVoiceInput = () => {
    if (!recognition) {
      showToast('Speech recognition not supported in this browser.');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      setIsListening(true);
      recognition.start();
    }
  };

  // Safe Web Text Extraction Logic for txt, csv, pdf, docx
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const base64Data = await getBase64(file);
        let extractedText = '';

        // Extract textual components for documents
        if (file.type.startsWith('text/') || file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
          extractedText = await file.text();
        } else if (file.name.endsWith('.pdf') || file.name.endsWith('.docx')) {
          // Read ASCII printable strings from the binary structure
          const buffer = await file.arrayBuffer();
          const arr = new Uint8Array(buffer);
          let rawChars = '';
          for (let j = 0; j < Math.min(arr.length, 40000); j++) {
            const char = arr[j];
            if ((char >= 32 && char <= 126) || char === 10 || char === 13) {
              rawChars += String.fromCharCode(char);
            }
          }
          extractedText = rawChars.replace(/\s+/g, ' ').trim();
        }

        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type || 'application/octet-stream',
            base64Data,
            extractedText,
          }),
        });

        const data = await res.json();
        if (res.ok) {
          setAttachments((prev) => [...prev, data]);
          showToast(`Attached ${file.name}`);
        } else {
          showToast('Failed to upload file.', 'error');
        }
      } catch (err) {
        console.error('File parsing error:', err);
        showToast('Error uploading file.', 'error');
      }
    }
    setUploading(false);
  };

  const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Camera integration using native getUserMedia
  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access failed:', err);
      showToast('Camera access blocked or not available.', 'error');
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    setShowCamera(false);
  };

  const snapPhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');

      // Register photo as attachment
      fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          fileName: `Snapshot-${Date.now().toString().slice(-4)}.jpg`,
          fileType: 'image/jpeg',
          base64Data: dataUrl,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          setAttachments((prev) => [...prev, data]);
          stopCamera();
          showToast('Captured snapshots!');
        })
        .catch((err) => {
          console.error('Camera upload error:', err);
          showToast('Failed to save snapshot.', 'error');
        });
    }
  };

  const shareChat = () => {
    if (messages.length === 0) return;
    const transcript = messages
      .map((m) => `[${m.role === 'user' ? 'User' : 'Assistant'}]:\n${m.content}`)
      .join('\n\n');
    navigator.clipboard.writeText(transcript);
    showToast('Chat transcript copied to clipboard!');
  };

  return (
    <div id="main-chat-container" className="flex-1 flex flex-col h-full bg-white dark:bg-zinc-950 text-gray-800 dark:text-zinc-100 transition-colors duration-300 relative">
      
      {/* Header Bar */}
      <header className="flex justify-between items-center px-6 py-3.5 border-b border-gray-100 dark:border-zinc-900 sticky top-0 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={onSidebarToggle}
            className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-500 dark:text-zinc-400 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Model Selection Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowModelDropdown(!showModelDropdown)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 text-xs font-semibold text-gray-700 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              {MODEL_LIST.find((m) => m.id === selectedModel)?.name}
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            <AnimatePresence>
              {showModelDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowModelDropdown(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute left-0 mt-1.5 w-60 rounded-2xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-xl p-2 z-50 overflow-hidden"
                  >
                    {MODEL_LIST.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => {
                          setSelectedModel(model.id);
                          setShowModelDropdown(false);
                        }}
                        className={`w-full flex flex-col text-left px-3.5 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-950/50 transition-colors cursor-pointer ${
                          selectedModel === model.id ? 'bg-gray-50/70 dark:bg-zinc-950/40' : ''
                        }`}
                      >
                        <span className="text-xs font-semibold text-gray-900 dark:text-zinc-50">{model.name}</span>
                        <span className="text-[10px] text-gray-400 dark:text-zinc-500 mt-0.5">{model.desc}</span>
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-1.5">
          {/* Temporary Chat Toggle */}
          <button
            onClick={() => {
              setIsTempChat(!isTempChat);
              showToast(isTempChat ? 'Logged chat mode enabled' : 'Temporary chat mode enabled');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold border cursor-pointer transition-all ${
              isTempChat
                ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-400 font-bold'
                : 'border-gray-100 dark:border-zinc-900 text-gray-500 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900/60'
            }`}
            title="When active, conversations are not saved to disk."
          >
            <Lock className="w-3.5 h-3.5" />
            Incognito
          </button>

          {messages.length > 0 && (
            <>
              <button
                onClick={shareChat}
                className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-500 dark:text-zinc-400 cursor-pointer"
                title="Share Conversation"
              >
                <Share2 className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => {
                  if (confirm('Clear current screen?')) {
                    onClearHistory();
                  }
                }}
                className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-500 dark:text-zinc-400 cursor-pointer"
                title="Clear screen"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Messages Feed View */}
      <div className="flex-1 overflow-y-auto px-6 select-text scrollbar-thin">
        <div className="max-w-3xl mx-auto py-6">
          {messages.length === 0 ? (
            /* Empty Chat Suggestion Interface */
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="mb-6 flex items-center justify-center w-16 h-16 rounded-3xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm border border-blue-500/10"
              >
                <Sparkles className="w-9 h-9 animate-pulse" />
              </motion.div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-zinc-50">
                How can I help you today?
              </h2>
              <p className="text-sm text-gray-500 dark:text-zinc-400 max-w-md mt-1.5 mb-10">
                Experience stunningly fast response speeds, comprehensive document reading, and text-to-image capabilities.
              </p>

              {/* Suggestions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 w-full max-w-2xl text-left">
                {SUGGESTIONS.map((s, idx) => {
                  const SugIcon = s.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => setInputText(s.desc)}
                      className="group p-4 border border-gray-100 hover:border-gray-200 dark:border-zinc-900 dark:hover:border-zinc-800 bg-gray-50/50 hover:bg-gray-50/80 dark:bg-zinc-950/40 dark:hover:bg-zinc-900/30 rounded-2xl cursor-pointer transition-all shadow-2xs hover:shadow-xs flex items-start gap-3.5"
                    >
                      <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 text-gray-500 dark:text-zinc-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                        <SugIcon className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-gray-900 dark:text-zinc-50">
                          {s.title}
                        </h4>
                        <p className="text-[11px] text-gray-500 dark:text-zinc-400 mt-1">
                          {s.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Active message items */
            <div className="space-y-2">
              {messages.map((msg) => (
                <div key={msg.id} className="group">
                  <MessageItem
                    message={msg}
                    onEdit={(msgId, newContent) => onEditMessage(msgId, newContent, (err) => showToast(err, 'error'))}
                    onRetry={(msgId) => onRetryMessage(msgId, (err) => showToast(err, 'error'))}
                    onRegenerate={(msgId) => onRegenerateMessage(msgId, (err) => showToast(err, 'error'))}
                    isGenerating={isGenerating}
                  />
                </div>
              ))}

              {/* Thinking Indicator */}
              {isGenerating && (
                <div className="flex gap-4 py-5 justify-start">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-500/10 shrink-0 shadow-xs">
                    <Sparkles className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="px-5 py-3.5 rounded-2xl text-sm text-gray-500 dark:text-zinc-400 rounded-tl-xs bg-gray-50/20">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Composer Area */}
      <footer className="px-6 pb-6 pt-2 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-zinc-950 dark:via-zinc-950/95">
        <div className="max-w-3xl mx-auto">
          
          {/* Active Attachments list */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2.5 mb-3.5 bg-gray-50/50 dark:bg-zinc-900/30 p-2.5 border border-gray-100 dark:border-zinc-900 rounded-2xl">
              {attachments.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-2 p-1.5 pr-2.5 border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl text-xs shadow-3xs"
                >
                  {a.fileType.startsWith('image/') ? (
                    <img
                      src={a.fileUrl}
                      alt={a.fileName}
                      referrerPolicy="no-referrer"
                      className="w-8.5 h-8.5 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-8.5 h-8.5 rounded-lg bg-gray-100 dark:bg-zinc-900 flex items-center justify-center text-gray-500">
                      <FileText className="w-4 h-4" />
                    </div>
                  )}
                  <span className="max-w-[140px] truncate text-[11px] font-semibold text-gray-700 dark:text-zinc-300">
                    {a.fileName}
                  </span>
                  <button
                    onClick={() => removeAttachment(a.id)}
                    className="p-0.5 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Composer Box */}
          <div className="border border-gray-200 dark:border-zinc-800 focus-within:border-gray-300 dark:focus-within:border-zinc-700 bg-gray-50/40 dark:bg-zinc-950 rounded-3xl shadow-xs focus-within:shadow-md transition-all">
            <div className="px-4 pt-3.5 pb-2.5 flex items-start gap-3.5">
              <textarea
                id="composer-input-text"
                rows={Math.min(inputText.split('\n').length || 1, 6)}
                placeholder="Message Aether AI..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 text-sm bg-transparent border-0 text-gray-950 dark:text-zinc-50 placeholder-gray-400 dark:placeholder-zinc-600 resize-none focus:outline-none focus:ring-0 leading-relaxed min-h-[30px]"
              />

              {/* Action Button Swap (Send / Stop) */}
              <div className="flex items-center shrink-0">
                {isGenerating ? (
                  <button
                    id="composer-stop-btn"
                    onClick={onStopGeneration}
                    className="p-2 rounded-2xl bg-zinc-900 text-white hover:bg-black dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 shadow-sm cursor-pointer"
                    title="Stop generation"
                  >
                    <Square className="w-4.5 h-4.5 fill-current" />
                  </button>
                ) : (
                  <button
                    id="composer-send-btn"
                    onClick={handleSend}
                    disabled={!inputText.trim() && attachments.length === 0}
                    className="p-2 rounded-2xl bg-zinc-900 hover:bg-black text-white dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 disabled:opacity-35 disabled:cursor-not-allowed shadow-sm cursor-pointer"
                  >
                    <Send className="w-4.5 h-4.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Input Toolbar panel */}
            <div className="px-4 py-2 border-t border-gray-100/50 dark:border-zinc-900/50 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-gray-400 dark:text-zinc-500">
                {/* Custom File attachments */}
                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*,text/plain,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                />
                <button
                  id="composer-attach-btn"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 hover:text-gray-600 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                  title="Attach txt, csv, pdf, docx, or images"
                >
                  <Paperclip className="w-4.5 h-4.5" />
                </button>
                <button
                  id="composer-image-btn"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 hover:text-gray-600 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                  title="Upload images"
                >
                  <ImageIcon className="w-4.5 h-4.5" />
                </button>
                <button
                  id="composer-camera-btn"
                  onClick={startCamera}
                  className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 hover:text-gray-600 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                  title="Capture snapshot with camera"
                >
                  <Camera className="w-4.5 h-4.5" />
                </button>
                <button
                  id="composer-mic-btn"
                  onClick={toggleVoiceInput}
                  className={`p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer ${
                    isListening ? 'text-blue-500 hover:text-blue-600 animate-pulse bg-blue-500/10' : 'hover:text-gray-600 dark:hover:text-zinc-300'
                  }`}
                  title={isListening ? 'Stop recording voice' : 'Type with voice'}
                >
                  {isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
                </button>
              </div>

              {/* Web Search toggle trigger */}
              <button
                id="composer-search-toggle"
                onClick={() => {
                  setWebSearchEnabled(!webSearchEnabled);
                  showToast(webSearchEnabled ? 'Web search deactivated' : 'Web search active');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold border cursor-pointer transition-all ${
                  webSearchEnabled
                    ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/20 dark:border-blue-900/40 dark:text-blue-400 shadow-sm'
                    : 'border-transparent text-gray-500 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-900'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                Web Search
              </button>
            </div>
          </div>

          <p className="text-[10px] text-center text-gray-400 dark:text-zinc-600 mt-2">
            Aether AI can make mistakes. Verify important information.
          </p>
        </div>
      </footer>

      {/* Embedded Live Camera Overlay View */}
      <AnimatePresence>
        {showCamera && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 overflow-hidden flex flex-col items-center gap-4 text-center"
            >
              <div className="flex justify-between items-center w-full">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-blue-400" /> Snap Photo
                </span>
                <button
                  onClick={stopCamera}
                  className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
              <div className="relative border-2 border-zinc-800 bg-black rounded-2xl w-full h-[320px] overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              </div>
              <div className="flex gap-3 justify-center w-full">
                <button
                  onClick={stopCamera}
                  className="px-4 py-2 text-xs font-semibold border border-zinc-800 text-zinc-400 rounded-xl hover:bg-zinc-800 cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={snapPhoto}
                  className="px-4 py-2 text-xs font-semibold bg-white text-zinc-950 rounded-xl hover:bg-zinc-100 flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Camera className="w-4 h-4" /> Take Picture
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Application Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className={`fixed bottom-6 right-6 z-50 px-4 py-3 border text-xs font-semibold rounded-xl shadow-lg flex items-center gap-2.5 max-w-sm ${
              toast.type === 'error'
                ? 'bg-red-50 dark:bg-red-950/90 text-red-900 dark:text-red-100 border-red-200 dark:border-red-900/60'
                : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-800 dark:border-zinc-200'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
            ) : (
              <Check className="w-4.5 h-4.5 text-emerald-500 dark:text-emerald-600 shrink-0" />
            )}
            <span className="flex-1">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
