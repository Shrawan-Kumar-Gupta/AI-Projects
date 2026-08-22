import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SettingsState {
  // Audio
  masterVolume: number;
  engineVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;

  // Graphics
  graphicsPreset: 'low' | 'medium' | 'high' | 'ultra';
  shadows: boolean;
  bloom: boolean;
  motionBlur: boolean;
  rainParticles: boolean;
  maxFps: number;

  // Gesture Controls & Camera
  gestureSensitivity: number; // 0.5 to 2.0
  gestureSmoothing: number; // 0.1 to 0.9
  showGestureOverlay: boolean;
  gestureOverlaySize: 'small' | 'medium' | 'large';
  selectedCameraDeviceId: string | null;
  showDebugOverlay: boolean;

  // Gameplay
  cameraFov: number;
  cameraPerspective: 'chase' | 'cockpit' | 'hood' | 'orbit';
  keyboardFallback: boolean;

  // Actions
  updateSettings: (newSettings: Partial<SettingsState>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      masterVolume: 0.8,
      engineVolume: 0.85,
      musicVolume: 0.6,
      sfxVolume: 0.8,
      muted: false,

      graphicsPreset: 'high',
      shadows: true,
      bloom: true,
      motionBlur: true,
      rainParticles: true,
      maxFps: 60,

      gestureSensitivity: 1.2,
      gestureSmoothing: 0.25,
      showGestureOverlay: true,
      gestureOverlaySize: 'medium',
      selectedCameraDeviceId: null,
      showDebugOverlay: false,

      cameraFov: 65,
      cameraPerspective: 'chase',
      keyboardFallback: true,

      updateSettings: (newSettings) => set((state) => ({ ...state, ...newSettings }))
    }),
    {
      name: 'apex_racing_settings'
    }
  )
);
