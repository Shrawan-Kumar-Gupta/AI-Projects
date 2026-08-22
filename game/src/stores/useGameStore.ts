import { create } from 'zustand';
import { GameMode, MapEnvironment, WeatherType, RaceLapData, LeaderboardEntry, AIRacer, Achievement } from '../types/game';
import { INITIAL_ACHIEVEMENTS } from '../constants/achievements';

export type GameScreen = 'main_menu' | 'garage' | 'map_select' | 'mode_select' | 'calibration' | 'playing' | 'race_results' | 'leaderboard' | 'achievements' | 'tutorial';

export type RaceStatus = 'idle' | 'countdown' | 'racing' | 'paused' | 'finished';

interface GameState {
  currentScreen: GameScreen;
  activeMode: GameMode;
  activeMapId: MapEnvironment;
  activeWeather: WeatherType;

  // Race Runtime
  raceStatus: RaceStatus;
  countdownValue: number; // 3, 2, 1, 0
  currentLap: number;
  totalLaps: number;
  currentSpeedKmh: number;
  currentRpm: number;
  currentGear: number;
  nitroLevel: number; // 0 to 100
  isNitroActive: boolean;
  driftPoints: number;
  currentDriftScore: number;
  driftMultiplier: number;
  isDrifting: boolean;

  // Race Progress
  playerPosition: number; // 1st, 2nd, 3rd, 4th
  currentCheckpointIndex: number;
  totalCheckpoints: number;
  checkpointTimeRemaining: number;
  raceStartTime: number;
  currentLapStartTime: number;
  bestLapTime: number | null;
  lapHistory: RaceLapData[];
  totalRaceTime: number;

  // AI Opponents
  aiRacers: AIRacer[];

  // Statistics & Progress
  leaderboard: LeaderboardEntry[];
  achievements: Achievement[];

  // Actions
  setScreen: (screen: GameScreen) => void;
  startRaceSession: (mode: GameMode, mapId: MapEnvironment) => void;
  setCountdown: (val: number) => void;
  setRaceStatus: (status: RaceStatus) => void;
  updateTelemetry: (speed: number, rpm: number, gear: number, nitro: number) => void;
  triggerNitro: (active: boolean) => void;
  addDriftPoints: (points: number) => void;
  setDriftingState: (isDrifting: boolean, score?: number, multiplier?: number) => void;
  passCheckpoint: (checkpointIndex: number) => void;
  completeLap: () => void;
  finishRace: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  restartRace: () => void;
  updateAIRacers: (racers: AIRacer[]) => void;
  unlockAchievement: (id: string) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  currentScreen: 'main_menu',
  activeMode: 'quick_race',
  activeMapId: 'night_city',
  activeWeather: 'rain',

  raceStatus: 'idle',
  countdownValue: 3,
  currentLap: 1,
  totalLaps: 3,
  currentSpeedKmh: 0,
  currentRpm: 1000,
  currentGear: 1,
  nitroLevel: 100,
  isNitroActive: false,
  driftPoints: 0,
  currentDriftScore: 0,
  driftMultiplier: 1,
  isDrifting: false,

  playerPosition: 1,
  currentCheckpointIndex: 0,
  totalCheckpoints: 8,
  checkpointTimeRemaining: 20,
  raceStartTime: 0,
  currentLapStartTime: 0,
  bestLapTime: null,
  lapHistory: [],
  totalRaceTime: 0,

  aiRacers: [
    {
      id: 'ai_1',
      name: 'Viper FX',
      carId: 'titan_r',
      customization: { paintColor: '#ef4444', paintType: 'metallic', rimStyle: 'sport_mesh', rimColor: '#111', spoilerStyle: 'gt_wing', bodyKit: 'widebody', windowTint: 'dark', licensePlate: 'VIPER', neonUnderglow: true, neonColor: '#ef4444', decalStyle: 'racing_stripes', suspensionHeight: 0 },
      distanceOnSpline: 0,
      speed: 0,
      lap: 1,
      position: 2,
      color: '#ef4444',
      difficulty: 'medium'
    },
    {
      id: 'ai_2',
      name: 'Shadow R',
      carId: 'venom_v10',
      customization: { paintColor: '#f59e0b', paintType: 'metallic', rimStyle: 'five_spoke', rimColor: '#111', spoilerStyle: 'cyber_wing', bodyKit: 'aero_spec', windowTint: 'dark', licensePlate: 'SHADOW', neonUnderglow: true, neonColor: '#f59e0b', decalStyle: 'none', suspensionHeight: 0 },
      distanceOnSpline: 0,
      speed: 0,
      lap: 1,
      position: 3,
      color: '#f59e0b',
      difficulty: 'medium'
    },
    {
      id: 'ai_3',
      name: 'Cyber Blade',
      carId: 'phantom_ev',
      customization: { paintColor: '#a855f7', paintType: 'chameleon', rimStyle: 'cyber_disc', rimColor: '#111', spoilerStyle: 'street', bodyKit: 'cyber_runner', windowTint: 'cyber_purple', licensePlate: 'CYBER', neonUnderglow: true, neonColor: '#a855f7', decalStyle: 'cyber_grid', suspensionHeight: 0 },
      distanceOnSpline: 0,
      speed: 0,
      lap: 1,
      position: 4,
      color: '#a855f7',
      difficulty: 'medium'
    }
  ],

  leaderboard: [
    { id: 'lb_1', playerName: 'Apex Legend', carName: 'Aero Vision Hyper', mapId: 'night_city', bestLapTime: 42.15, totalTime: 128.45, date: '2026-07-28' },
    { id: 'lb_2', playerName: 'Ghost Racer', carName: 'Venom V10 Super', mapId: 'desert', bestLapTime: 45.80, totalTime: 140.20, date: '2026-07-27' },
    { id: 'lb_3', playerName: 'Drift Queen', carName: 'Titan R V8', mapId: 'snow', bestLapTime: 51.30, totalTime: 158.90, date: '2026-07-29' }
  ],

  achievements: INITIAL_ACHIEVEMENTS,

  setScreen: (screen) => set({ currentScreen: screen }),

  startRaceSession: (mode, mapId) => {
    const now = Date.now();
    set({
      activeMode: mode,
      activeMapId: mapId,
      currentScreen: 'playing',
      raceStatus: 'countdown',
      countdownValue: 3,
      currentLap: 1,
      totalLaps: mode === 'drift_mode' ? 2 : mode === 'time_trial' ? 1 : 3,
      currentSpeedKmh: 0,
      currentRpm: 1000,
      currentGear: 1,
      nitroLevel: 100,
      isNitroActive: false,
      driftPoints: 0,
      currentDriftScore: 0,
      driftMultiplier: 1,
      isDrifting: false,
      playerPosition: 1,
      currentCheckpointIndex: 0,
      checkpointTimeRemaining: 25,
      raceStartTime: now,
      currentLapStartTime: now,
      lapHistory: [],
      totalRaceTime: 0
    });
  },

  setCountdown: (val) => set({ countdownValue: val }),

  setRaceStatus: (status) => set({ raceStatus: status }),

  updateTelemetry: (speed, rpm, gear, nitro) => set({
    currentSpeedKmh: Math.round(speed),
    currentRpm: Math.round(rpm),
    currentGear: gear,
    nitroLevel: nitro
  }),

  triggerNitro: (active) => set({ isNitroActive: active }),

  addDriftPoints: (points) => set((state) => ({ driftPoints: state.driftPoints + points })),

  setDriftingState: (isDrifting, score = 0, multiplier = 1) => set({
    isDrifting,
    currentDriftScore: score,
    driftMultiplier: multiplier
  }),

  passCheckpoint: (checkpointIndex) => {
    set((state) => ({
      currentCheckpointIndex: checkpointIndex,
      checkpointTimeRemaining: Math.min(30, state.checkpointTimeRemaining + 10)
    }));
  },

  completeLap: () => {
    const state = get();
    const now = Date.now();
    const lapTime = (now - state.currentLapStartTime) / 1000;
    
    const newHistory = [...state.lapHistory, { lapNumber: state.currentLap, lapTime }];
    const newBest = state.bestLapTime === null ? lapTime : Math.min(state.bestLapTime, lapTime);

    if (state.currentLap >= state.totalLaps) {
      // Race completed!
      const totalTime = (now - state.raceStartTime) / 1000;
      set({
        lapHistory: newHistory,
        bestLapTime: newBest,
        totalRaceTime: totalTime,
        raceStatus: 'finished',
        currentScreen: 'race_results'
      });
    } else {
      set({
        currentLap: state.currentLap + 1,
        currentLapStartTime: now,
        lapHistory: newHistory,
        bestLapTime: newBest,
        currentCheckpointIndex: 0
      });
    }
  },

  finishRace: () => set({ raceStatus: 'finished', currentScreen: 'race_results' }),

  pauseGame: () => {
    if (get().raceStatus === 'racing') {
      set({ raceStatus: 'paused' });
    }
  },

  resumeGame: () => {
    if (get().raceStatus === 'paused') {
      set({ raceStatus: 'racing' });
    }
  },

  restartRace: () => {
    const { activeMode, activeMapId } = get();
    get().startRaceSession(activeMode, activeMapId);
  },

  updateAIRacers: (aiRacers) => set({ aiRacers }),

  unlockAchievement: (id) => set((state) => ({
    achievements: state.achievements.map((ach) =>
      ach.id === id ? { ...ach, unlocked: true, progress: ach.maxProgress } : ach
    )
  }))
}));
