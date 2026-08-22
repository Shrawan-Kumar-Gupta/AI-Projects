export type GameMode = 
  | 'quick_race'
  | 'championship'
  | 'time_trial'
  | 'drift_mode'
  | 'knockout'
  | 'checkpoint_race'
  | 'endless_highway'
  | 'free_roam';

export type MapEnvironment = 'night_city' | 'desert' | 'snow' | 'forest' | 'city_highway';

export type WeatherType = 'sunny' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'fog' | 'night';

export type CarCategory = 'sports' | 'muscle' | 'suv' | 'supercar' | 'hypercar' | 'electric';

export type AIDifficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export interface CarSpecs {
  id: string;
  name: string;
  category: CarCategory;
  topSpeed: number; // km/h
  acceleration: number; // 0-100 scale
  handling: number; // 0-100 scale
  weight: number; // kg
  grip: number; // 0-100 scale
  nitroCapacity: number; // seconds
  braking: number; // 0-100 scale
  price: number; // coins
  unlocked: boolean;
  description: string;
  dimensions: {
    width: number;
    height: number;
    length: number;
  };
}

export interface CarCustomization {
  paintColor: string;
  paintType: 'gloss' | 'matte' | 'metallic' | 'chameleon' | 'chrome';
  rimStyle: 'stock' | 'sport_mesh' | 'five_spoke' | 'cyber_disc' | 'forged_v2';
  rimColor: string;
  spoilerStyle: 'none' | 'street' | 'gt_wing' | 'cyber_wing' | 'drag_spoiler';
  bodyKit: 'stock' | 'widebody' | 'aero_spec' | 'cyber_runner';
  windowTint: 'none' | 'light' | 'dark' | 'cyber_purple' | 'gold_reflection';
  licensePlate: string;
  neonUnderglow: boolean;
  neonColor: string;
  decalStyle: 'none' | 'racing_stripes' | 'tribal' | 'cyber_grid' | 'flames';
  suspensionHeight: number; // -0.1 to 0.1
}

export interface AIRacer {
  id: string;
  name: string;
  carId: string;
  customization: CarCustomization;
  distanceOnSpline: number;
  speed: number;
  lap: number;
  position: number;
  color: string;
  difficulty: AIDifficulty;
}

export interface TrackCheckpoint {
  id: number;
  position: [number, number, number];
  rotation: number; // Y angle
  width: number;
  distanceFromStart: number;
}

export interface RaceLapData {
  lapNumber: number;
  lapTime: number; // seconds
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  carName: string;
  mapId: MapEnvironment;
  bestLapTime: number; // seconds
  totalTime: number;
  date: string;
  isPlayer?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  rewardCoins: number;
  progress: number;
  maxProgress: number;
}
