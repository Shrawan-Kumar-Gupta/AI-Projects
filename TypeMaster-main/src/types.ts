/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserStats {
  totalTests: number;
  totalTimeSeconds: number;
  averageWpm: number;
  highestWpm: number;
  averageAccuracy: number;
  currentStreak: number;
  highestStreak: number;
  lastPracticeDate: string | null;
  xp: number;
  level: number;
  coins: number;
  weakKeys: { [key: string]: number }; // key -> error count
  correctKeys: { [key: string]: number }; // key -> success count
}

export interface TypingSession {
  id: string;
  timestamp: string;
  mode: 'test' | 'lesson' | 'custom' | 'multiplayer';
  subMode: string; // e.g. "30s", "Lesson 3", "Zen"
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  duration: number;
  keystrokes: {
    correct: number;
    incorrect: number;
    extra: number;
    missed: number;
    backspaces: number;
  };
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  requirementType: 'tests' | 'wpm' | 'accuracy' | 'streak' | 'coins';
  requirementValue: number;
  coinReward: number;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface Lesson {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Programming';
  category: string; // e.g. "Home Row", "Punctuation", "JS Essentials"
  instruction: string; // Posture/finger positioning text
  text: string;
  fingerGuide: string; // Describes which fingers to use
}

export interface CosmeticItem {
  id: string;
  name: string;
  type: 'keyboard' | 'cursor' | 'sound';
  price: number;
  value: string;
  purchased: boolean;
  previewColor?: string;
}

export interface GameSettings {
  theme: 'dark' | 'light' | 'oled';
  activeKeyboardSkin: string; // "default" | "matrix" | "cyberpunk" | "milkshake" | "solarized"
  activeCursorStyle: 'blinking' | 'underscore' | 'neon' | 'hidden';
  activeSound: 'mechanical' | 'retro' | 'bubble' | 'silent';
  soundVolume: number; // 0 to 1
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'sans' | 'mono';
  keyboardLayout: 'QWERTY' | 'AZERTY' | 'DVORAK';
  colorBlindMode: boolean;
  reducedMotion: boolean;
  zenMode?: boolean;
  blindMode?: boolean;
  hardcoreMode?: boolean;
}

export interface AIAnalysis {
  struggles: string[];
  strengths: string[];
  suggestions: string[];
  summary: string;
}

export interface RaceRacer {
  id: string;
  name: string;
  avatar: string;
  isAI: boolean;
  wpm: number;
  progress: number; // 0 to 100
  finished: boolean;
  finishTime?: number;
  rank?: number;
}
