import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe, Eye, UserCheck, Sliders, Trash2, Download, Check } from 'lucide-react';
import { UserSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: string;
  onSettingsUpdated: (settings: UserSettings) => void;
  onClearHistory: () => void;
}

const ACCENT_COLORS = [
  { id: 'blue', name: 'Ocean Blue', class: 'bg-blue-500' },
  { id: 'emerald', name: 'Emerald', class: 'bg-emerald-500' },
  { id: 'violet', name: 'Violet', class: 'bg-violet-500' },
  { id: 'amber', name: 'Amber', class: 'bg-amber-500' },
  { id: 'rose', name: 'Rose', class: 'bg-rose-500' },
];

export default function SettingsModal({
  isOpen,
  onClose,
  token,
  onSettingsUpdated,
  onClearHistory,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'general' | 'appearance' | 'personalization' | 'data'>('general');
  const [settings, setSettings] = useState<UserSettings>({
    language: 'en',
    theme: 'system',
    accentColor: 'blue',
    defaultModel: 'gemini-3.5-flash',
    customInstructions: '',
    preferredStyle: 'detailed',
  });
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (isOpen && token) {
      fetch('/api/settings', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && !data.error) {
            setSettings(data);
          }
        })
        .catch((err) => console.error('Error fetching settings:', err));
    }
  }, [isOpen, token]);

  const handleSaveSetting = async (key: keyof UserSettings, value: any) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updated),
      });
      const data = await res.json();
      if (res.ok) {
        onSettingsUpdated(data);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      }
    } catch (err) {
      console.error('Error updating settings:', err);
    }
  };

  const handleExportData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/conversations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const conversations = await res.json();

      // Export file payload
      const exportPayload = {
        exportedAt: new Date().toISOString(),
        settings,
        conversations,
      };

      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aether-ai-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div id="settings-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[550px]"
      >
        {/* Sidebar Nav */}
        <div className="w-full md:w-56 bg-gray-50/50 dark:bg-zinc-950/40 border-b md:border-b-0 md:border-r border-gray-100 dark:border-zinc-800 p-6 flex flex-col justify-between">
          <div className="space-y-1.5">
            <h2 className="text-sm font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-4 px-2">
              Settings
            </h2>
            <button
              onClick={() => setActiveTab('general')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'general'
                  ? 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100'
                  : 'text-gray-500 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900/50'
              }`}
            >
              <Globe className="w-4.5 h-4.5" />
              General
            </button>
            <button
              onClick={() => setActiveTab('appearance')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'appearance'
                  ? 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100'
                  : 'text-gray-500 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900/50'
              }`}
            >
              <Eye className="w-4.5 h-4.5" />
              Appearance
            </button>
            <button
              onClick={() => setActiveTab('personalization')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'personalization'
                  ? 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100'
                  : 'text-gray-500 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900/50'
              }`}
            >
              <UserCheck className="w-4.5 h-4.5" />
              Personalization
            </button>
            <button
              onClick={() => setActiveTab('data')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'data'
                  ? 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100'
                  : 'text-gray-500 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900/50'
              }`}
            >
              <Sliders className="w-4.5 h-4.5" />
              Data Controls
            </button>
          </div>

          <div className="hidden md:block">
            {saveSuccess && (
              <span className="text-[11px] text-emerald-500 dark:text-emerald-400 font-medium flex items-center gap-1.5 animate-fade-in">
                <Check className="w-3.5 h-3.5" /> All changes saved
              </span>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 flex flex-col h-full bg-white dark:bg-zinc-900 relative">
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-zinc-800">
            <h3 className="text-base font-semibold text-gray-900 dark:text-zinc-50 capitalize">
              {activeTab} Settings
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-zinc-400 cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {activeTab === 'general' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 dark:text-zinc-400">Language</label>
                  <select
                    id="settings-select-lang"
                    value={settings.language}
                    onChange={(e) => handleSaveSetting('language', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/50 text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="en">English (US)</option>
                    <option value="es">Español (Spanish)</option>
                    <option value="fr">Français (French)</option>
                    <option value="de">Deutsch (German)</option>
                    <option value="ja">日本語 (Japanese)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 dark:text-zinc-400">Default AI Model</label>
                  <select
                    id="settings-select-model"
                    value={settings.defaultModel}
                    onChange={(e) => handleSaveSetting('defaultModel', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/50 text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="gemini-3.5-flash">Gemini 3.5 Flash (Default - Fast & Smart)</option>
                    <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Complex Reasoning & Coding)</option>
                    <option value="gemini-3.1-flash-lite-image">Gemini Flash Image (Image Generation)</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-500 dark:text-zinc-400 block">Color Theme</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['light', 'dark', 'system'] as const).map((themeOption) => (
                      <button
                        key={themeOption}
                        id={`settings-theme-${themeOption}`}
                        onClick={() => handleSaveSetting('theme', themeOption)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium border capitalize cursor-pointer transition-all ${
                          settings.theme === themeOption
                            ? 'bg-gray-900 border-gray-900 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-900 shadow-sm font-semibold'
                            : 'border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-zinc-400 bg-gray-50/50 dark:bg-zinc-950/30'
                        }`}
                      >
                        {themeOption}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-500 dark:text-zinc-400 block">Accent Accent Color</label>
                  <div className="flex gap-2">
                    {ACCENT_COLORS.map((color) => (
                      <button
                        key={color.id}
                        onClick={() => handleSaveSetting('accentColor', color.id)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-all ${color.class} hover:scale-105 shadow-sm`}
                      >
                        {settings.accentColor === color.id && (
                          <Check className="w-4 h-4 text-white" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'personalization' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 dark:text-zinc-400">Custom System Instructions</label>
                  <textarea
                    id="settings-custom-instructions"
                    rows={4}
                    placeholder="Tell the AI how to act, what boundaries to respect, or what formats to prioritize (e.g. 'I write mostly React code', 'Prefer short and snappy responses')"
                    value={settings.customInstructions}
                    onChange={(e) => handleSaveSetting('customInstructions', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/50 text-gray-900 dark:text-zinc-100 placeholder-gray-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 dark:text-zinc-400">Preferred Response Tone</label>
                  <select
                    id="settings-pref-style"
                    value={settings.preferredStyle}
                    onChange={(e) => handleSaveSetting('preferredStyle', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/50 text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="concise">Concise - Short and to the point</option>
                    <option value="detailed">Detailed - Structured & analytical</option>
                    <option value="creative">Creative - Expressive & conversational</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-4">
                <div className="p-4 border border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/30 rounded-2xl flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-zinc-50">Clear Chat History</h4>
                    <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">
                      Deletes all active and archived conversations forever. This cannot be undone.
                    </p>
                  </div>
                  <button
                    id="settings-btn-clear"
                    onClick={() => {
                      if (confirm('Are you absolutely sure you want to delete ALL your conversations? This action is irreversible.')) {
                        onClearHistory();
                        onClose();
                      }
                    }}
                    className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/30 dark:hover:bg-red-950/50 dark:text-red-400 rounded-xl text-xs font-medium cursor-pointer transition-colors"
                  >
                    Clear All
                  </button>
                </div>

                <div className="p-4 border border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/30 rounded-2xl flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-zinc-50">Export My Data</h4>
                    <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">
                      Download a structured JSON export of your personal parameters and full chat transcript.
                    </p>
                  </div>
                  <button
                    id="settings-btn-export"
                    onClick={handleExportData}
                    disabled={loading}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-medium cursor-pointer transition-colors disabled:opacity-55"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {loading ? 'Exporting...' : 'Export JSON'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
