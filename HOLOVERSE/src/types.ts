export interface ObjectPart {
  id: string;
  name: string;
  description: string;
  // PBR and physical properties
  weight: string;
  density: string;
  temperature: string;
  purpose: string;
  history: string;
  manufacturer: string;
  composition: string;
  // Positioning for exploded view
  offset: [number, number, number]; // X, Y, Z translation vector in exploded state
  scale?: [number, number, number];
  color?: string;
}

export interface HolographicObject {
  id: string;
  name: string;
  category: 'astrophysics' | 'biology' | 'technology' | 'geology';
  tagline: string;
  description: string;
  discovery: string;
  applications: string;
  interestingFacts: string[];
  // Object components
  parts: ObjectPart[];
  // Default scale and position
  defaultScale: number;
  rotationSpeed?: number;
  // Voice command identifiers
  voiceAliases: string[];
}

export interface JarvisMessage {
  id: string;
  sender: 'user' | 'jarvis';
  text: string;
  timestamp: Date;
  highlightedPartId?: string;
  actionTriggered?: string;
}

export interface SystemAchievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  icon: string;
}

export interface AppState {
  selectedObjectId: string;
  activePartId: string | null;
  explodedAmount: number; // 0 (assembled) to 1 (fully exploded)
  isXRayMode: boolean;
  xRayOpacity: number;
  crossSectionSlice: number; // -1 to 1 slicing position, 1 = no slice
  isCrossSectionEnabled: boolean;
  isAutoRotating: boolean;
  rotationSpeed: number;
  zoomLevel: number;
  cameraBrightness: number;
  isCameraMirrored: boolean;
  isBackgroundBlurred: boolean;
  isVoiceEnabled: boolean;
  isLaserPointerActive: boolean;
  isAmbientHumPlaying: boolean;
  isMuted: boolean;
  searchQuery: string;
  activeCategory: string;
  favorites: string[];
  recentObjects: string[];
  achievements: SystemAchievement[];
}
