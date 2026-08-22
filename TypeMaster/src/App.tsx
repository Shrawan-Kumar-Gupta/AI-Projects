/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GameSettings, UserStats, TypingSession, Lesson, CosmeticItem, Achievement } from './types';
import {
  DEFAULT_LESSONS,
  DEFAULT_QUOTES,
  DEFAULT_WORDS,
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_SHOP_ITEMS
} from './lessons';
import { playSuccessSound, playKeySound } from './sound';

// Components
import TypingEngine from './components/TypingEngine';
import Keyboard from './components/Keyboard';
import ResultsView from './components/ResultsView';
import Dashboard from './components/Dashboard';
import LessonsView from './components/LessonsView';
import MultiplayerView from './components/MultiplayerView';
import ShopView from './components/ShopView';

// Icons
import {
  Trophy, Zap, Percent, Clock, Award, Users, BookOpen, Key, Coins, Play,
  RefreshCw, Flame, Sparkles, ChevronRight, Settings, Moon, Sun, HelpCircle,
  Volume2, ShieldAlert, Laptop, EyeOff, Skull, Compass, Home, BarChart3, ShoppingBag
} from 'lucide-react';

const STORAGE_KEYS = {
  STATS: 'typemaster_stats',
  HISTORY: 'typemaster_history',
  SETTINGS: 'typemaster_settings',
  ACHIEVEMENTS: 'typemaster_achievements',
  SHOP: 'typemaster_purchased_cosmetics',
  COMPLETED_LESSONS: 'typemaster_completed_lessons',
};

// Initial state helpers
const initialSettings: GameSettings = {
  theme: 'dark',
  activeKeyboardSkin: 'default',
  activeCursorStyle: 'blinking',
  activeSound: 'mechanical',
  soundVolume: 0.5,
  fontSize: 'md',
  fontFamily: 'sans',
  keyboardLayout: 'QWERTY',
  colorBlindMode: false,
  reducedMotion: false,
};

const initialStats: UserStats = {
  totalTests: 0,
  totalTimeSeconds: 0,
  averageWpm: 0,
  highestWpm: 0,
  averageAccuracy: 0,
  currentStreak: 0,
  highestStreak: 0,
  lastPracticeDate: null,
  xp: 0,
  level: 1,
  coins: 50, // Starting balance
  weakKeys: {},
  correctKeys: {},
};

export default function App() {
  // Navigation states
  const [activeView, setActiveView] = useState<'home' | 'test' | 'learn' | 'race' | 'shop' | 'dashboard'>('home');
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Core Persistent states
  const [settings, setSettings] = useState<GameSettings>(initialSettings);
  const [userStats, setUserStats] = useState<UserStats>(initialStats);
  const [sessionHistory, setSessionHistory] = useState<TypingSession[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(DEFAULT_ACHIEVEMENTS);
  const [purchasedCosmeticIds, setPurchasedCosmeticIds] = useState<string[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);

  // Speed Test specific configurations
  const [testDuration, setTestDuration] = useState<number | null>(30); // 15, 30, 60, 120, null (for word limit)
  const [testWordCount, setTestWordCount] = useState<number | null>(null); // 10, 25, 50, 100, null (for timer limit)
  const [selectedPromptText, setSelectedPromptText] = useState('');
  
  // Modifiers checkboxes
  const [isZenMode, setIsZenMode] = useState(false);
  const [isBlindMode, setIsBlindMode] = useState(false);
  const [isHardcoreMode, setIsHardcoreMode] = useState(false);

  // Custom text practice creator
  const [showCustomTextModal, setShowCustomTextModal] = useState(false);
  const [customInputText, setCustomInputText] = useState('');

  // Active training/test state tracking
  const [activeTrainingLesson, setActiveTrainingLesson] = useState<Lesson | null>(null);
  const [testRunning, setTestRunning] = useState(false);
  const [testFinishedSession, setTestFinishedSession] = useState<TypingSession | null>(null);
  const [activeTestTimeline, setActiveTestTimeline] = useState<{ wpm: number[]; accuracy: number[]; time: number[]; mistakesAtKey: string[] }>({
    wpm: [], accuracy: [], time: [], mistakesAtKey: []
  });

  const [earnedRewards, setEarnedRewards] = useState({ xp: 0, coins: 0 });

  // Keyboard live highlight mapping
  const [activeKeyHighlight, setActiveKeyHighlight] = useState<string | null>(null);
  const [pressedKeyHighlight, setPressedKeyHighlight] = useState<string | null>(null);

  // Load state on mount
  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (storedSettings) setSettings(JSON.parse(storedSettings));

      const storedStats = localStorage.getItem(STORAGE_KEYS.STATS);
      if (storedStats) setUserStats(JSON.parse(storedStats));

      const storedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (storedHistory) setSessionHistory(JSON.parse(storedHistory));

      const storedAchievements = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
      if (storedAchievements) setAchievements(JSON.parse(storedAchievements));

      const storedShop = localStorage.getItem(STORAGE_KEYS.SHOP);
      if (storedShop) setPurchasedCosmeticIds(JSON.parse(storedShop));

      const storedLessons = localStorage.getItem(STORAGE_KEYS.COMPLETED_LESSONS);
      if (storedLessons) setCompletedLessonIds(JSON.parse(storedLessons));
    } catch (e) {
      console.error('Failed to load local storage configurations', e);
    }
  }, []);

  // Save states helper
  const saveState = (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`Failed to save state for key ${key}`, e);
    }
  };

  // Keyboard active key capture helper
  const handleEngineKeyPress = (key: string) => {
    setPressedKeyHighlight(key);
    setTimeout(() => setPressedKeyHighlight(null), 100);
  };

  // Trigger test text generation based on settings
  const generateTestPrompt = () => {
    setTestRunning(false);
    setTestFinishedSession(null);
    setActiveTrainingLesson(null);

    let prompt = '';
    if (testWordCount !== null) {
      // Randomized words mode
      const selectedWords = [];
      for (let i = 0; i < testWordCount; i++) {
        selectedWords.push(DEFAULT_WORDS[Math.floor(Math.random() * DEFAULT_WORDS.length)]);
      }
      prompt = selectedWords.join(' ');
    } else {
      // General quotes mode
      prompt = DEFAULT_QUOTES[Math.floor(Math.random() * DEFAULT_QUOTES.length)];
    }

    setSelectedPromptText(prompt);
    
    // Auto find first key to highlight
    if (prompt.length > 0) {
      setActiveKeyHighlight(prompt[0]);
    }
  };

  // Prepare custom practice session
  const handleStartCustomText = () => {
    if (!customInputText.trim()) return;
    setTestRunning(false);
    setTestFinishedSession(null);
    setActiveTrainingLesson(null);

    setSelectedPromptText(customInputText.trim());
    setActiveKeyHighlight(customInputText.trim()[0]);
    setShowCustomTextModal(false);
    setActiveView('test');
  };

  // Trigger lesson training
  const handleSelectLesson = (lesson: Lesson) => {
    setActiveTrainingLesson(lesson);
    setSelectedPromptText(lesson.text);
    setActiveKeyHighlight(lesson.text[0]);
    setTestFinishedSession(null);
    setTestRunning(false);
    setActiveView('test');
  };

  // Trigger next sequential lesson
  const handleNextLesson = () => {
    if (!activeTrainingLesson) return;
    const currentIdx = DEFAULT_LESSONS.findIndex(l => l.id === activeTrainingLesson.id);
    const nextLesson = DEFAULT_LESSONS[currentIdx + 1];
    if (nextLesson) {
      handleSelectLesson(nextLesson);
    }
  };

  // Human typed session completed callback
  const handleTestFinished = (
    session: TypingSession,
    timeline: { wpm: number[]; accuracy: number[]; time: number[]; mistakesAtKey: string[] }
  ) => {
    // 1. Calculate Rewards (XP and Coins)
    const baseWpm = session.wpm;
    const baseAcc = session.accuracy;
    
    // XP reward formula: WPM * 3 + (Accuracy bonus if > 90)
    let xpAward = Math.round(baseWpm * 2.5);
    if (baseAcc > 90) xpAward += Math.round((baseAcc - 90) * 15);
    
    // Coins reward formula: WPM / 2 + Accuracy coins
    let coinsAward = Math.round(baseWpm / 3);
    if (baseAcc >= 95) coinsAward += 15;
    if (baseAcc === 100) coinsAward += 25; // Perfect typing bonus!

    // If Zen or Hardcore mode is active, grant additional multipliers
    if (isHardcoreMode) {
      xpAward = Math.round(xpAward * 1.5);
      coinsAward = Math.round(coinsAward * 1.5);
    }

    setEarnedRewards({ xp: xpAward, coins: coinsAward });

    // 2. Update stats and history
    const updatedHistory = [session, ...sessionHistory];
    setSessionHistory(updatedHistory);
    saveState(STORAGE_KEYS.HISTORY, updatedHistory);

    // Update Weak and Correct keys frequencies
    const newWeakKeys = { ...userStats.weakKeys };
    const newCorrectKeys = { ...userStats.correctKeys };

    timeline.mistakesAtKey.forEach((char) => {
      newWeakKeys[char] = (newWeakKeys[char] || 0) + 1;
    });

    // Parse correct keys frequency
    const typedWords = selectedPromptText.split(/\s+/);
    typedWords.forEach((word) => {
      word.split('').forEach((char) => {
        const lower = char.toLowerCase();
        if (!timeline.mistakesAtKey.includes(lower)) {
          newCorrectKeys[lower] = (newCorrectKeys[lower] || 0) + 1;
        }
      });
    });

    // Evaluate streaks (continuous dates)
    const todayStr = new Date().toISOString().split('T')[0];
    let newStreak = userStats.currentStreak;
    if (userStats.lastPracticeDate !== todayStr) {
      if (userStats.lastPracticeDate) {
        const lastDate = new Date(userStats.lastPracticeDate);
        const todayDate = new Date(todayStr);
        const diffDays = Math.ceil(Math.abs(todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          newStreak += 1;
        } else if (diffDays > 1) {
          newStreak = 1;
        }
      } else {
        newStreak = 1;
      }
    }

    const totalTests = userStats.totalTests + 1;
    const totalTime = userStats.totalTimeSeconds + session.duration;
    const highestWpm = Math.max(userStats.highestWpm, session.wpm);
    const avgWpm = Math.round(updatedHistory.reduce((acc, curr) => acc + curr.wpm, 0) / updatedHistory.length);
    const avgAcc = Math.round(updatedHistory.reduce((acc, curr) => acc + curr.accuracy, 0) / updatedHistory.length);

    // Level up thresholds (each level takes 1000 XP)
    const newXp = userStats.xp + xpAward;
    const newLevel = Math.floor(newXp / 1000) + 1;
    const levelUpUnlocked = newLevel > userStats.level;

    const newStats: UserStats = {
      totalTests,
      totalTimeSeconds: totalTime,
      averageWpm: avgWpm,
      highestWpm,
      averageAccuracy: avgAcc,
      currentStreak: newStreak,
      highestStreak: Math.max(userStats.highestStreak, newStreak),
      lastPracticeDate: todayStr,
      xp: newXp,
      level: newLevel,
      coins: userStats.coins + coinsAward,
      weakKeys: newWeakKeys,
      correctKeys: newCorrectKeys,
    };

    setUserStats(newStats);
    saveState(STORAGE_KEYS.STATS, newStats);

    // Save completed lesson index
    if (activeTrainingLesson && session.accuracy >= 90) {
      const updatedCompletedLessons = [...completedLessonIds];
      if (!updatedCompletedLessons.includes(activeTrainingLesson.id)) {
        updatedCompletedLessons.push(activeTrainingLesson.id);
        setCompletedLessonIds(updatedCompletedLessons);
        saveState(STORAGE_KEYS.COMPLETED_LESSONS, updatedCompletedLessons);
      }
    }

    // 3. Evaluate and unlock achievements
    const updatedAchievements = achievements.map((ach) => {
      if (ach.unlocked) return ach;
      
      let eligible = false;
      if (ach.requirementType === 'tests' && totalTests >= ach.requirementValue) eligible = true;
      if (ach.requirementType === 'wpm' && highestWpm >= ach.requirementValue) eligible = true;
      if (ach.requirementType === 'accuracy' && session.accuracy >= ach.requirementValue) eligible = true;
      if (ach.requirementType === 'streak' && newStreak >= ach.requirementValue) eligible = true;
      if (ach.requirementType === 'coins' && newStats.coins >= ach.requirementValue) eligible = true;

      if (eligible) {
        // Unlock immediately
        return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
      }
      return ach;
    });

    setAchievements(updatedAchievements);
    saveState(STORAGE_KEYS.ACHIEVEMENTS, updatedAchievements);

    // 4. Update timeline metrics and route
    setActiveTestTimeline(timeline);
    setTestFinishedSession(session);
    setTestRunning(false);
  };

  // Simulated multiplayer race finished callback
  const handleFinishedRace = (session: TypingSession, coinsBonus: number) => {
    // Award standard XP and Coins plus race place bonus!
    const baseWpm = session.wpm;
    const baseAcc = session.accuracy;
    
    let xpAward = Math.round(baseWpm * 2.5) + 50; // Racer race participations bonus
    let coinsAward = Math.round(baseWpm / 3) + coinsBonus;

    const newXp = userStats.xp + xpAward;
    const newLevel = Math.floor(newXp / 1000) + 1;

    const updatedHistory = [session, ...sessionHistory];
    setSessionHistory(updatedHistory);
    saveState(STORAGE_KEYS.HISTORY, updatedHistory);

    const newStats: UserStats = {
      ...userStats,
      totalTests: userStats.totalTests + 1,
      totalTimeSeconds: userStats.totalTimeSeconds + session.duration,
      highestWpm: Math.max(userStats.highestWpm, session.wpm),
      averageWpm: Math.round(updatedHistory.reduce((acc, curr) => acc + curr.wpm, 0) / updatedHistory.length),
      averageAccuracy: Math.round(updatedHistory.reduce((acc, curr) => acc + curr.accuracy, 0) / updatedHistory.length),
      xp: newXp,
      level: newLevel,
      coins: userStats.coins + coinsAward,
    };

    setUserStats(newStats);
    saveState(STORAGE_KEYS.STATS, newStats);
  };

  // Claim achievement rewards manually
  const handleClaimAchievement = (id: string) => {
    const ach = achievements.find(a => a.id === id);
    if (!ach || !ach.unlocked) return;

    // Grant additional rewards as claimed indicator
    const newCoins = userStats.coins + ach.coinReward;
    const newXp = userStats.xp + ach.xpReward;
    const newLevel = Math.floor(newXp / 1000) + 1;

    const updatedStats = { ...userStats, coins: newCoins, xp: newXp, level: newLevel };
    setUserStats(updatedStats);
    saveState(STORAGE_KEYS.STATS, updatedStats);

    const updatedAchs = achievements.map((a) => {
      if (a.id === id) {
        return { ...a, unlocked: true, claimed: true }; // Flag claimed
      }
      return a;
    });

    setAchievements(updatedAchs);
    saveState(STORAGE_KEYS.ACHIEVEMENTS, updatedAchs);
    playSuccessSound(settings.soundVolume);
    alert(`Achievement Rewards Claimed! Received +${ach.coinReward} Typing Coins and +${ach.xpReward} XP!`);
  };

  // Coin Purchase shop flow
  const handlePurchaseShopItem = (item: CosmeticItem) => {
    if (userStats.coins < item.price) return;
    
    const updatedCoins = userStats.coins - item.price;
    setUserStats({ ...userStats, coins: updatedCoins });
    saveState(STORAGE_KEYS.STATS, { ...userStats, coins: updatedCoins });

    const newPurchasedIds = [...purchasedCosmeticIds, item.id];
    setPurchasedCosmeticIds(newPurchasedIds);
    saveState(STORAGE_KEYS.SHOP, newPurchasedIds);

    // Auto-equip the newly purchased item
    handleEquipCosmetic(item.type, item.value);
  };

  // Equip unlocked cosmetics
  const handleEquipCosmetic = (type: 'keyboard' | 'cursor' | 'sound', value: string) => {
    let updatedSettings = { ...settings };
    if (type === 'keyboard') updatedSettings.activeKeyboardSkin = value;
    if (type === 'sound') updatedSettings.activeSound = value;
    if (type === 'cursor') updatedSettings.activeCursorStyle = value;

    setSettings(updatedSettings);
    saveState(STORAGE_KEYS.SETTINGS, updatedSettings);
  };

  // Reset local state statistics
  const handleClearHistory = () => {
    if (confirm('Are you absolutely sure you want to clear your local typing stats and history? This cannot be undone!')) {
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
      localStorage.removeItem(STORAGE_KEYS.STATS);
      localStorage.removeItem(STORAGE_KEYS.COMPLETED_LESSONS);
      setSessionHistory([]);
      setUserStats(initialStats);
      setCompletedLessonIds([]);
      alert('Local history and practice logs reset successfully.');
    }
  };

  // Generate initial prompt if empty
  useEffect(() => {
    if (!selectedPromptText) {
      generateTestPrompt();
    }
  }, [testDuration, testWordCount]);

  // Handle dark mode / theme visual classes on root html element
  const getThemeClass = () => {
    if (settings.theme === 'light') return 'bg-slate-50 text-slate-900 font-sans min-h-screen';
    if (settings.theme === 'oled') return 'bg-black text-slate-100 font-sans min-h-screen';
    return 'bg-[#0F172A] text-slate-100 font-sans min-h-screen'; // Default Dark Theme
  };

  const isLight = settings.theme === 'light';
  const isOled = settings.theme === 'oled';
  
  // Base theme classes
  const themeBg = isLight ? 'bg-slate-50 text-slate-900' : isOled ? 'bg-black text-slate-100' : 'bg-[#0F172A] text-slate-100';
  const headerBg = isLight ? 'bg-white/85 border-slate-200 text-slate-900' : isOled ? 'bg-black/85 border-zinc-900 text-slate-100' : 'bg-[#0F172A]/85 border-slate-800/80 text-slate-100';
  const cardBg = isLight ? 'bg-white border-slate-200/80 text-slate-900' : isOled ? 'bg-zinc-950 border-zinc-900 text-slate-100' : 'bg-slate-900/40 border-slate-800/80 text-slate-100';
  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-50';
  const textSecondary = isLight ? 'text-slate-500' : 'text-slate-400';
  const borderPrimary = isLight ? 'border-slate-200' : isOled ? 'border-zinc-900' : 'border-slate-800/80';
  
  const buttonPrimary = 'bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 px-5 py-2.5 shadow-sm';
  const buttonSecondary = isLight 
    ? 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg font-medium text-sm shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 px-5 py-2.5'
    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-855 rounded-lg font-medium text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 px-5 py-2.5';

  return (
    <div className={getThemeClass()} id="applet-viewport-root">
      
      {/* 1. HEADER SECTION CONTAINER */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b px-4 md:px-6 py-3 transition-colors ${
        isLight ? 'bg-white/80 border-slate-200 shadow-sm' : isOled ? 'bg-black/80 border-zinc-900' : 'bg-[#0F172A]/80 border-slate-800'
      }`} id="nav-header-bar">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Logo */}
            <div
              onClick={() => { setActiveView('home'); setTestRunning(false); }}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-sm">
                T
              </div>
              <span className={`font-sans font-bold text-base tracking-tight transition-all select-none ${
                isLight ? 'text-slate-900 group-hover:text-blue-600' : 'text-slate-100 group-hover:text-blue-400'
              }`}>
                TypeMaster AI
              </span>
            </div>

            {/* View selectors */}
            <nav className="hidden md:flex items-center gap-1 text-xs font-medium">
              <button
                onClick={() => { setActiveView('test'); generateTestPrompt(); }}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeView === 'test' 
                    ? isLight ? 'bg-slate-100 text-blue-600' : 'bg-slate-800 text-blue-400'
                    : isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                🎯 Speed Test
              </button>
              <button
                onClick={() => { setActiveView('learn'); setTestRunning(false); }}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeView === 'learn' 
                    ? isLight ? 'bg-slate-100 text-blue-600' : 'bg-slate-800 text-blue-400'
                    : isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                🎓 Academy
              </button>
              <button
                onClick={() => { setActiveView('race'); setTestRunning(false); }}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeView === 'race' 
                    ? isLight ? 'bg-slate-100 text-blue-600' : 'bg-slate-800 text-blue-400'
                    : isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                🏎️ Race Arena
              </button>
              <button
                onClick={() => { setActiveView('shop'); setTestRunning(false); }}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeView === 'shop' 
                    ? isLight ? 'bg-slate-100 text-blue-600' : 'bg-slate-800 text-blue-400'
                    : isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                🛍️ Cosmetics
              </button>
              <button
                onClick={() => { setActiveView('dashboard'); setTestRunning(false); }}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeView === 'dashboard' 
                    ? isLight ? 'bg-slate-100 text-blue-600' : 'bg-slate-800 text-blue-400'
                    : isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                📊 Dashboard
              </button>
            </nav>
          </div>

          {/* Quick Stats Widget and Settings button */}
          <div className="flex items-center gap-4">
            <div className={`hidden sm:flex items-center gap-3 border px-3 py-1 rounded-lg text-xs font-medium select-none ${
              isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-900/60 border-slate-800/80 text-slate-300'
            }`}>
              <span className="flex items-center gap-1 text-rose-600">
                <Flame className="w-3.5 h-3.5 fill-rose-600/10" /> {userStats.currentStreak}d
              </span>
              <span className={`w-[1px] h-3.5 ${isLight ? 'bg-slate-200' : 'bg-slate-850'}`}></span>
              <span className="flex items-center gap-1 text-amber-600">
                <Coins className="w-3.5 h-3.5" /> {userStats.coins}
              </span>
              <span className={`w-[1px] h-3.5 ${isLight ? 'bg-slate-200' : 'bg-slate-850'}`}></span>
              <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>Lvl {userStats.level}</span>
            </div>

            <button
              onClick={() => setShowSettingsModal(true)}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isLight ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900' : 'bg-slate-900 hover:bg-slate-800 border-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
              title="Open Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. BODY CONTENT ROUTER SWITCH */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10">
        
        {/* VIEW A: LANDING PAGE HERO */}
        {activeView === 'home' && (
          <div className="space-y-12 py-6 text-center md:text-left">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              {/* Left Column: Heading CTAs */}
              <div className="space-y-6">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 border text-xs font-medium rounded-full select-none ${
                  isLight ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-blue-950/40 border-blue-500/20 text-blue-400'
                }`}>
                  <Sparkles className="w-3.5 h-3.5" /> Introducing TypeMaster v2.5 with Gemini AI Coach
                </div>

                <h1 className={`text-4xl md:text-5xl lg:text-6xl font-sans font-bold tracking-tight leading-tight ${
                  isLight ? 'text-slate-950' : 'text-white'
                }`}>
                  Master Your <span className="text-blue-600">Typing Skills</span>
                </h1>

                <p className={`text-sm md:text-base leading-relaxed max-w-xl mx-auto md:mx-0 ${
                  isLight ? 'text-slate-600' : 'text-slate-400'
                }`}>
                  Become faster, more accurate, and more confident through touch-typing lessons, real-time metrics feedback, and structured progress tracking.
                </p>

                {/* Main Action CTAs */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center md:justify-start">
                  <button
                    onClick={() => { setActiveView('test'); generateTestPrompt(); }}
                    className={buttonPrimary}
                  >
                    <Play className="w-4 h-4 fill-white" /> Start Free Test
                  </button>
                  <button
                    onClick={() => setActiveView('learn')}
                    className={buttonSecondary}
                  >
                    <BookOpen className="w-4 h-4" /> Touch Typing Lessons
                  </button>
                </div>
              </div>

              {/* Right Column: Visualizer Deck */}
              <div className={`border rounded-2xl p-6 shadow-sm relative overflow-hidden ${cardBg}`}>
                {/* Clean typing mockup */}
                <div className="h-44 flex flex-col justify-between p-2 relative font-sans text-sm select-none">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded-full bg-slate-300 dark:bg-slate-700"></div>
                      <div className="w-3.5 h-3.5 rounded-full bg-slate-300 dark:bg-slate-700"></div>
                      <div className="w-3.5 h-3.5 rounded-full bg-slate-300 dark:bg-slate-700"></div>
                    </div>
                    <div className={`font-mono leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                      <span className="text-emerald-500">The quick brown fox</span>{' '}
                      <span className="text-emerald-500">jumps over the</span>{' '}
                      <span className="relative text-blue-600 font-bold border-b-2 border-blue-600">lazy<span className="absolute right-0 top-0 h-4 w-[2px] bg-blue-600 animate-pulse"></span></span>{' '}
                      <span className={isLight ? 'text-slate-400' : 'text-slate-500'}>dog with high precision and hand coordination.</span>
                    </div>
                  </div>

                  <div className={`flex justify-between items-center text-xs font-mono text-slate-500 border-t pt-3 mt-4 ${
                    isLight ? 'border-slate-100' : 'border-slate-800/50'
                  }`}>
                    <div className="flex items-center gap-4">
                      <span>Speed: <strong className="text-blue-600">85 WPM</strong></span>
                      <span>Accuracy: <strong className="text-emerald-500">100%</strong></span>
                    </div>
                    <span>SaaS design system</span>
                  </div>
                </div>
              </div>
            </div>

            {/* How It Works & FAQ section */}
            <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t text-left ${
              isLight ? 'border-slate-200' : 'border-slate-900'
            }`}>
              <div className={`p-5 rounded-xl border transition-all ${cardBg}`}>
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold mb-3">
                  🎓
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Structured Finger Guides</h3>
                <p className={`text-xs mt-1.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Structured lessons map out correct key finger patterns to lock in spatial muscle pathways cleanly.
                </p>
              </div>
              <div className={`p-5 rounded-xl border transition-all ${cardBg}`}>
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold mb-3">
                  🧠
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Gemini AI Coaching Review</h3>
                <p className={`text-xs mt-1.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Secure server-side Gemini evaluations diagnose your weak keys and backspace thresholds with targeted feedback.
                </p>
              </div>
              <div className={`p-5 rounded-xl border transition-all ${cardBg}`}>
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold mb-3">
                  🏆
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Gamified Levels & Shop</h3>
                <p className={`text-xs mt-1.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Earn XP and coins by practicing to unlock keyboard skins, retro typewriter clicks, and caret styles.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* VIEW B: SPEED TEST WORKSPACE */}
        {activeView === 'test' && (
          <div className="space-y-6" id="typing-test-workspace">
            {!testRunning && !testFinishedSession ? (
              /* Test configurations Setup selector */
              <div className={`border rounded-2xl p-6 md:p-8 shadow-sm space-y-6 ${cardBg}`}>
                <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 gap-4 ${
                  isLight ? 'border-slate-200' : 'border-slate-800/80'
                }`}>
                  <div>
                    <h2 className="text-lg font-bold flex items-center gap-1.5"><Laptop className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Prepare Speed Drill</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Customize your duration limits or choose randomized vocab drills.</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowCustomTextModal(true)}
                      className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        isLight ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-sm' : 'bg-slate-855 hover:bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      Paste Custom Text
                    </button>
                  </div>
                </div>

                {/* Option 1: Duration timers */}
                <div className="space-y-3">
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Timer Limit (Seconds)</span>
                  <div className="flex flex-wrap gap-2">
                    {[15, 30, 60, 120].map((sec) => (
                      <button
                        key={sec}
                        onClick={() => { setTestDuration(sec); setTestWordCount(null); }}
                        className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                          testDuration === sec
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                            : isLight 
                            ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50' 
                            : 'bg-slate-955 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        ⏱️ {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                {/* Option 2: Word limits */}
                <div className="space-y-3">
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Word count Limit</span>
                  <div className="flex flex-wrap gap-2">
                    {[10, 25, 50, 100].map((words) => (
                      <button
                        key={words}
                        onClick={() => { setTestWordCount(words); setTestDuration(null); }}
                        className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                          testWordCount === words
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                            : isLight 
                            ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50' 
                            : 'bg-slate-955 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        🔤 {words} Words
                      </button>
                    ))}
                  </div>
                </div>

                {/* Modifiers checklist selectors */}
                <div className={`grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t ${
                  isLight ? 'border-slate-200' : 'border-slate-800/60'
                }`}>
                  {/* Zen Mode */}
                  <label className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer select-none transition-all ${
                    isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200' : 'bg-slate-955/40 hover:bg-slate-900/40 border-slate-855/80'
                  }`}>
                    <input
                      type="checkbox"
                      checked={isZenMode}
                      onChange={(e) => setIsZenMode(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <div className="text-left">
                      <span className={`text-xs font-bold block ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>Zen Mode</span>
                      <span className="text-[10px] text-slate-500 leading-none">Hides WPM HUD during test</span>
                    </div>
                  </label>

                  {/* Blind Mode */}
                  <label className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer select-none transition-all ${
                    isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200' : 'bg-slate-955/40 hover:bg-slate-900/40 border-slate-855/80'
                  }`}>
                    <input
                      type="checkbox"
                      checked={isBlindMode}
                      onChange={(e) => setIsBlindMode(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <div className="text-left">
                      <span className={`text-xs font-bold block ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>Blind Mode</span>
                      <span className="text-[10px] text-slate-500 leading-none">Reveals accuracy highlights on finish only</span>
                    </div>
                  </label>

                  {/* Hardcore Mode */}
                  <label className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer select-none transition-all ${
                    isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200' : 'bg-slate-955/40 hover:bg-slate-900/40 border-slate-855/80'
                  }`}>
                    <input
                      type="checkbox"
                      checked={isHardcoreMode}
                      onChange={(e) => setIsHardcoreMode(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                    />
                    <div className="text-left">
                      <span className={`text-xs font-bold block ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>Hardcore Mode</span>
                      <span className="text-[10px] text-slate-500 leading-none">Sudden death - 1 typo fails test</span>
                    </div>
                  </label>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => { setTestRunning(true); }}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-lg transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-4 h-4 fill-white" /> Start Practice Drill
                  </button>
                </div>
              </div>
            ) : testRunning ? (
              /* Active Test Running workspace with Typing Engine */
              <div className="space-y-6">
                {activeTrainingLesson && (
                  <div className={`p-4 rounded-lg border ${
                    isLight 
                      ? 'bg-blue-50 border-blue-200 text-slate-800' 
                      : 'bg-blue-950/20 border-blue-800/40 text-slate-200'
                  }`}>
                    <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-bold block uppercase tracking-wider">Lesson Focus: {activeTrainingLesson.category}</span>
                    <h3 className="text-sm font-bold mt-0.5">{activeTrainingLesson.title}</h3>
                    <p className={`text-xs leading-relaxed mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{activeTrainingLesson.instruction}</p>
                  </div>
                )}

                {/* Core Typing Board */}
                <TypingEngine
                  text={selectedPromptText}
                  mode={activeTrainingLesson ? 'lesson' : 'test'}
                  subMode={activeTrainingLesson ? activeTrainingLesson.title : testWordCount ? `${testWordCount} words` : `${testDuration}s`}
                  durationLimitSeconds={testDuration}
                  wordLimit={testWordCount}
                  settings={{
                    ...settings,
                    zenMode: isZenMode,
                    blindMode: isBlindMode,
                    hardcoreMode: isHardcoreMode,
                  }}
                  onKeyPress={handleEngineKeyPress}
                  onFinished={handleTestFinished}
                />

                {/* Animated Keyboard below */}
                <Keyboard
                  currentKey={activeKeyHighlight}
                  pressedKey={pressedKeyHighlight}
                  layout={settings.keyboardLayout}
                  skin={settings.activeKeyboardSkin}
                />
              </div>
            ) : (
              /* Completed Results page */
              <ResultsView
                session={testFinishedSession!}
                timeline={activeTestTimeline}
                xpEarned={earnedRewards.xp}
                coinsEarned={earnedRewards.coins}
                onRestart={generateTestPrompt}
                onNextLesson={activeTrainingLesson ? handleNextLesson : undefined}
                hasMoreLessons={
                  activeTrainingLesson
                    ? DEFAULT_LESSONS.findIndex(l => l.id === activeTrainingLesson.id) < DEFAULT_LESSONS.length - 1
                    : false
                }
                theme={settings.theme}
              />
            )}
          </div>
        )}

        {/* VIEW C: LEARN ACADEMY TUTORIAL LISTS */}
        {activeView === 'learn' && (
          <LessonsView
            onSelectLesson={handleSelectLesson}
            completedLessonIds={completedLessonIds}
            theme={settings.theme}
          />
        )}

        {/* VIEW D: RACE MULTIPLAYER SIMULATOR */}
        {activeView === 'race' && (
          <MultiplayerView
            settings={settings}
            onFinishedRace={handleFinishedRace}
            theme={settings.theme}
          />
        )}

        {/* VIEW E: COSMETIC SHOP */}
        {activeView === 'shop' && (
          <ShopView
            coins={userStats.coins}
            purchasedIds={purchasedCosmeticIds}
            settings={settings}
            onPurchase={handlePurchaseShopItem}
            onEquip={handleEquipCosmetic}
            itemsList={DEFAULT_SHOP_ITEMS}
            theme={settings.theme}
          />
        )}

        {/* VIEW F: ANALYTICS DASHBOARD */}
        {activeView === 'dashboard' && (
          <Dashboard
            stats={userStats}
            history={sessionHistory}
            achievements={achievements}
            onClaimAchievement={handleClaimAchievement}
            onClearHistory={handleClearHistory}
            theme={settings.theme}
          />
        )}
      </main>

      {/* 3. SETTINGS OVERLAY FLYOUT DRAWER */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className={`border rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-6 ${
            isLight ? 'bg-white border-slate-200 text-slate-950' : 'bg-slate-900 border-slate-800 text-slate-100'
          }`}>
            <div className={`flex items-center justify-between border-b pb-3 ${
              isLight ? 'border-slate-100' : 'border-slate-800'
            }`}>
              <h3 className="text-base font-bold flex items-center gap-1.5"><Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Platform Preferences</h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-xs text-slate-500 hover:text-slate-300 font-mono cursor-pointer"
              >
                Close (ESC)
              </button>
            </div>

            {/* Layout options selection */}
            <div className="space-y-4 text-xs">
              
              {/* Keyboard Layout */}
              <div className="space-y-1.5">
                <span className="font-bold text-slate-500 dark:text-slate-400 block">Keyboard Layout</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['QWERTY', 'AZERTY', 'DVORAK'] as const).map((l) => (
                    <button
                      key={l}
                      onClick={() => setSettings({ ...settings, keyboardLayout: l })}
                      className={`py-1.5 rounded-lg border font-mono font-bold cursor-pointer transition-all ${
                        settings.keyboardLayout === l
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : isLight 
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                          : 'bg-slate-955 border-slate-855 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme Selector */}
              <div className="space-y-1.5">
                <span className="font-bold text-slate-500 dark:text-slate-400 block">Visual UI Theme</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['dark', 'light', 'oled'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setSettings({ ...settings, theme: t })}
                      className={`py-1.5 rounded-lg border capitalize font-bold cursor-pointer transition-all ${
                        settings.theme === t
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                          : 'bg-slate-955 border-slate-855 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t === 'oled' ? 'OLED pitch-black' : t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size controls */}
              <div className="space-y-1.5">
                <span className="font-bold text-slate-500 dark:text-slate-400 block">Text Size Accessibility</span>
                <div className="grid grid-cols-4 gap-2 font-mono">
                  {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => setSettings({ ...settings, fontSize: size })}
                      className={`py-1.5 rounded-lg border font-bold uppercase cursor-pointer transition-all ${
                        settings.fontSize === size
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                          : 'bg-slate-955 border-slate-855 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sound volume level slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-bold flex items-center gap-1"><Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Sound Effects Volume</span>
                  <span className="font-mono">{Math.round(settings.soundVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.soundVolume}
                  onChange={(e) => setSettings({ ...settings, soundVolume: parseFloat(e.target.value) })}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>

            <button
              onClick={() => setShowSettingsModal(false)}
              className={`w-full py-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800' : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
              }`}
            >
              Apply and Close
            </button>
          </div>
        </div>
      )}

      {/* 4. CUSTOM TEXT PRACTICE CREATION POPUP MODAL */}
      {showCustomTextModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className={`border rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 ${
            isLight ? 'bg-white border-slate-200 text-slate-950' : 'bg-slate-900 border-slate-800 text-slate-100'
          }`}>
            <div className={`flex items-center justify-between border-b pb-2 ${
              isLight ? 'border-slate-100' : 'border-slate-800'
            }`}>
              <h3 className="text-sm font-bold">Custom Text Training</h3>
              <button
                onClick={() => setShowCustomTextModal(false)}
                className="text-xs text-slate-500 hover:text-slate-300 font-mono cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block tracking-wider">Paste or type your practice text</span>
              <textarea
                value={customInputText}
                onChange={(e) => setCustomInputText(e.target.value)}
                placeholder="Paste paragraph text, standard programming snippets, or literary quotes here..."
                rows={5}
                className={`w-full p-3.5 rounded-lg text-xs font-mono focus:border-blue-500/60 focus:outline-none leading-relaxed border ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-955 border-slate-855 text-slate-300'
                }`}
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setShowCustomTextModal(false)}
                className={`py-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700' : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-400'
                }`}
              >
                Close
              </button>
              <button
                onClick={handleStartCustomText}
                className="py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
              >
                Load Custom text
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer credits and details */}
      <footer className={`text-center py-10 text-xs text-slate-500 border-t ${
        isLight ? 'border-slate-200 bg-white' : 'border-slate-900 bg-transparent'
      }`} id="platform-footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-4">
          <span>TypeMaster AI • Designed for optimal hand coordination and micro-timing precision.</span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400" /> Client Sandbox Active
          </span>
        </div>
      </footer>
    </div>
  );
}
