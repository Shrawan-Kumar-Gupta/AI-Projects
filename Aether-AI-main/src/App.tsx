import { useState, useEffect, useRef } from 'react';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import MainChat from './components/MainChat';
import SettingsModal from './components/SettingsModal';
import { Conversation, Message, User, UserSettings, Attachment } from './types';

export default function App() {
  // Authentication State
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('aether_token'));
  const [user, setUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('aether_user');
    return cached ? JSON.parse(cached) : null;
  });

  // Chat Data States
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Settings & Themes States
  const [userSettings, setUserSettings] = useState<UserSettings>({
    language: 'en',
    theme: 'system',
    accentColor: 'blue',
    defaultModel: 'gemini-3.5-flash',
    customInstructions: '',
    preferredStyle: 'detailed',
  });

  // UI Drawer State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  // 1. Theme Configuration Listener
  useEffect(() => {
    const applyTheme = () => {
      const root = window.document.documentElement;
      const isDark =
        userSettings.theme === 'dark' ||
        (userSettings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

      if (isDark) {
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
      } else {
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
      }
    };

    applyTheme();

    if (userSettings.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
  }, [userSettings.theme]);

  // Accent Accent Class Builder
  useEffect(() => {
    const root = window.document.documentElement;
    // Clear previous colors
    root.classList.forEach((cls) => {
      if (cls.startsWith('accent-')) root.classList.remove(cls);
    });
    root.classList.add(`accent-${userSettings.accentColor}`);
  }, [userSettings.accentColor]);

  // 2. Load User Profile on Mount (if token exists)
  useEffect(() => {
    if (token) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) throw new Error('Session expired');
          return res.json();
        })
        .then((data) => {
          setUser(data.user);
          localStorage.setItem('aether_user', JSON.stringify(data.user));
          fetchConversations();
          fetchSettings();
        })
        .catch(() => {
          handleLogout();
        });
    }
  }, [token]);

  // 3. Load Active Chat History
  useEffect(() => {
    if (activeConvId && token) {
      fetch(`/api/conversations/${activeConvId}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setMessages(data);
          }
        })
        .catch((err) => console.error('Error fetching chat history:', err));
    } else {
      setMessages([]);
    }
  }, [activeConvId]);

  const fetchConversations = () => {
    if (!token) return;
    fetch('/api/conversations', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setConversations(data);
        }
      })
      .catch((err) => console.error('Error loading conversations:', err));
  };

  const fetchSettings = () => {
    if (!token) return;
    fetch('/api/settings', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setUserSettings(data);
        }
      })
      .catch((err) => console.error('Error loading settings:', err));
  };

  const handleAuthSuccess = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('aether_token', newToken);
    localStorage.setItem('aether_user', JSON.stringify(newUser));
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setUser(null);
    setConversations([]);
    setActiveConvId(null);
    setMessages([]);
    localStorage.removeItem('aether_token');
    localStorage.removeItem('aether_user');
  };

  // 4. Primary Message Sender & SSE Parser
  const handleSendMessage = async (params: {
    content: string;
    attachments: Attachment[];
    webSearchEnabled: boolean;
    model: string;
    isTempChat: boolean;
    onError?: (err: string) => void;
  }) => {
    if (isGenerating || !token) return;

    let targetConvId = activeConvId;

    // A. Auto-create a conversation if none exists and not a temporary chat
    if (!targetConvId && !params.isTempChat) {
      try {
        const titleText = params.content.slice(0, 30).trim() || 'New Chat';
        const res = await fetch('/api/conversations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title: titleText, model: params.model }),
        });
        const newConv = await res.json();
        if (!res.ok) throw new Error(newConv.error || 'Failed to start conversation');

        targetConvId = newConv.id;
        setActiveConvId(newConv.id);
        // Refresh sidebar
        setConversations((prev) => [newConv, ...prev]);
      } catch (err) {
        console.error('Error creating conversation:', err);
        return;
      }
    }

    setIsGenerating(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      // If temporary chat (unrecorded), we insert the user message locally
      if (params.isTempChat) {
        const localUserMsg: Message = {
          id: `local-user-${Date.now()}`,
          conversationId: 'temp',
          role: 'user',
          content: params.content,
          createdAt: new Date().toISOString(),
          attachments: params.attachments,
        };
        setMessages((prev) => [...prev, localUserMsg]);
      }

      // Start Stream Fetch
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          conversationId: targetConvId || 'temp', // Fallback for temp chats
          content: params.content,
          attachments: params.attachments,
          webSearchEnabled: params.webSearchEnabled,
          model: params.model,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error('Streaming failed or connection error.');
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullAssistantText = '';

      if (!reader) throw new Error('Null response body stream.');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() || ''; // keep trailing incomplete block in buffer

        for (const block of blocks) {
          const lines = block.split('\n');
          let eventName = '';
          let dataStr = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) {
              eventName = line.substring(7).trim();
            } else if (line.startsWith('data: ')) {
              dataStr = line.substring(6).trim();
            }
          }

          if (dataStr) {
            const data = JSON.parse(dataStr);

            if (eventName === 'userMessage' && !params.isTempChat) {
              // Confirm user message saved on the server
              setMessages((prev) => {
                // If it's already rendered, don't duplicate
                if (prev.some((m) => m.id === data.id)) return prev;
                return [...prev, data];
              });
            } else if (eventName === 'chunk') {
              fullAssistantText += data.text;
              // Render incremental streaming chunks
              setMessages((prev) => {
                const filtered = prev.filter((m) => m.id !== 'assistant-temp');
                return [
                  ...filtered,
                  {
                    id: 'assistant-temp',
                    conversationId: targetConvId || 'temp',
                    role: 'assistant',
                    content: fullAssistantText,
                    createdAt: new Date().toISOString(),
                  },
                ];
              });
            } else if (eventName === 'messageComplete') {
              // Swap temporary streaming message for verified message
              setMessages((prev) => {
                const filtered = prev.filter((m) => m.id !== 'assistant-temp');
                return [...filtered, data];
              });
              // Refresh sidebar to reflect latest titles/timestamps
              fetchConversations();
            } else if (eventName === 'error') {
              console.error('Server side generative error:', data.error);
              if (params.onError) {
                params.onError(data.error);
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Chat thread execution failure:', err);
        if (params.onError) {
          params.onError(err.message || 'Network interrupted or failed to stream.');
        }
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsGenerating(false);
  };

  // 5. Message Editing & Retries
  const handleEditMessage = async (messageId: string, newContent: string, onError?: (err: string) => void) => {
    if (!activeConvId || !token) return;

    try {
      const res = await fetch(`/api/conversations/${activeConvId}/messages/trim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ messageId, newContent }),
      });

      if (res.ok) {
        // Refresh local message list to represent trimmed thread
        const updatedMsgsRes = await fetch(`/api/conversations/${activeConvId}/messages`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const updatedMsgs = await updatedMsgsRes.json();
        setMessages(updatedMsgs);

        // Re-trigger generation using the newly edited prompt
        handleSendMessage({
          content: newContent,
          attachments: [],
          webSearchEnabled: false,
          model: userSettings.defaultModel,
          isTempChat: false,
          onError,
        });
      }
    } catch (err: any) {
      console.error('Error editing prompt:', err);
      if (onError) onError(err.message || 'Error editing message.');
    }
  };

  const handleRetryMessage = async (messageId: string, onError?: (err: string) => void) => {
    if (!activeConvId || !token) return;

    // Find message content
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;

    try {
      const res = await fetch(`/api/conversations/${activeConvId}/messages/trim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ messageId }),
      });

      if (res.ok) {
        // Fetch and refresh trimmed history
        const updatedMsgsRes = await fetch(`/api/conversations/${activeConvId}/messages`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const updatedMsgs = await updatedMsgsRes.json();
        setMessages(updatedMsgs);

        // Re-trigger sending
        handleSendMessage({
          content: msg.content,
          attachments: msg.attachments || [],
          webSearchEnabled: false,
          model: userSettings.defaultModel,
          isTempChat: false,
          onError,
        });
      }
    } catch (err: any) {
      console.error('Retry execution failed:', err);
      if (onError) onError(err.message || 'Error retrying message.');
    }
  };

  const handleRegenerateMessage = async (messageId: string, onError?: (err: string) => void) => {
    if (!activeConvId || !token) return;

    // Find the last user message preceding this assistant response
    const currentIdx = messages.findIndex((m) => m.id === messageId);
    if (currentIdx === -1) return;

    // Look back for last user message
    let lastUserMsg: Message | null = null;
    for (let i = currentIdx - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserMsg = messages[i];
        break;
      }
    }

    if (!lastUserMsg) return;

    try {
      // Trim thread from that user message ID (deleting the bad assistant answer)
      const res = await fetch(`/api/conversations/${activeConvId}/messages/trim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ messageId: lastUserMsg.id }),
      });

      if (res.ok) {
        // Refresh trimmed chat
        const updatedMsgsRes = await fetch(`/api/conversations/${activeConvId}/messages`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const updatedMsgs = await updatedMsgsRes.json();
        setMessages(updatedMsgs);

        // Re-trigger generation
        handleSendMessage({
          content: lastUserMsg.content,
          attachments: lastUserMsg.attachments || [],
          webSearchEnabled: false,
          model: userSettings.defaultModel,
          isTempChat: false,
          onError,
        });
      }
    } catch (err: any) {
      console.error('Regenerate execution failed:', err);
      if (onError) onError(err.message || 'Error regenerating response.');
    }
  };

  // 6. Sidebar Actions
  const handleRenameConversation = (id: string, title: string) => {
    if (!token) return;
    fetch(`/api/conversations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title }),
    })
      .then(() => fetchConversations())
      .catch((err) => console.error('Error renaming conversation:', err));
  };

  const handlePinConversation = (id: string, isPinned: boolean) => {
    if (!token) return;
    fetch(`/api/conversations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isPinned }),
    })
      .then(() => fetchConversations())
      .catch((err) => console.error('Error pinning conversation:', err));
  };

  const handleArchiveConversation = (id: string, isArchived: boolean) => {
    if (!token) return;
    fetch(`/api/conversations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isArchived }),
    })
      .then(() => {
        fetchConversations();
        if (id === activeConvId) {
          setActiveConvId(null);
        }
      })
      .catch((err) => console.error('Error archiving conversation:', err));
  };

  const handleDeleteConversation = (id: string) => {
    if (!token) return;
    fetch(`/api/conversations/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(() => {
        fetchConversations();
        if (id === activeConvId) {
          setActiveConvId(null);
        }
      })
      .catch((err) => console.error('Error deleting conversation:', err));
  };

  const handleClearAllHistory = async () => {
    if (!token) return;
    for (const c of conversations) {
      await fetch(`/api/conversations/${c.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    fetchConversations();
    setActiveConvId(null);
    setMessages([]);
  };

  const handleClearCurrentScreen = () => {
    setMessages([]);
  };

  if (!token) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  const activeConversation = conversations.find((c) => c.id === activeConvId) || null;

  return (
    <div id="app-root-layout" className="flex h-screen w-screen overflow-hidden bg-white dark:bg-zinc-950 transition-colors duration-300">
      {/* Drawer Sidebar */}
      <Sidebar
        conversations={conversations}
        activeConvId={activeConvId}
        user={user}
        onSelectConv={setActiveConvId}
        onNewChat={() => setActiveConvId(null)}
        onRenameConv={handleRenameConversation}
        onPinConv={handlePinConversation}
        onArchiveConv={handleArchiveConversation}
        onDeleteConv={handleDeleteConversation}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLogout={handleLogout}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Panel */}
      <MainChat
        conversation={activeConversation}
        messages={messages}
        isGenerating={isGenerating}
        onSendMessage={handleSendMessage}
        onStopGeneration={handleStopGeneration}
        onClearHistory={handleClearCurrentScreen}
        onEditMessage={handleEditMessage}
        onRetryMessage={handleRetryMessage}
        onRegenerateMessage={handleRegenerateMessage}
        onSidebarToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        userToken={token}
      />

      {/* Settings Modal overlay */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        token={token}
        onSettingsUpdated={setUserSettings}
        onClearHistory={handleClearAllHistory}
      />
    </div>
  );
}
