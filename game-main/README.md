# Apex Motion - 3D Webcam Gesture Racing Game

**Apex Motion** is a AAA-quality, browser-based 3D car racing game controlled in real-time using webcam hand gestures powered by **MediaPipe Hand Landmarker**, **Three.js**, **React Three Fiber**, and a custom **60 FPS Arcade Vehicle Physics Engine**.

---

## 🏎️ Key Features

- **Real-Time Hand Gesture Controls**:
  - **Steering**: Move hand left or right relative to neutral position.
  - **Acceleration**: Open palm (5 fingers extended).
  - **Braking / Reverse**: Closed fist.
  - **Hand Brake / Drift**: Peace sign (V gesture).
  - **Nitro Boost**: Thumbs up.
  - **Horn**: Point index finger up.
  - **Toggle Headlights**: Extend pinky finger.
  - **Camera View**: Show 3 fingers.
  - **Pause Game**: Open palm held facing camera.
  - **Menu Select**: Pinch thumb & index finger.

- **5 AAA Environments**:
  1. *Neo Tokyo Expressway* (Night City with rain reflections & neon skyscrapers)
  2. *Dune Canyon Run* (Desert Oasis with rocky canyons & sunset lighting)
  3. *Glacier Pass Summit* (Snow Mountain with falling snowfall & icy roads)
  4. *Redwood Creek Valley* (Forest Valley with mist, waterfalls & redwood trees)
  5. *Sunset Bay Ring* (Coastal Highway with long high-speed ocean bridges)

- **6 Unique Realistic Vehicles**:
  - *Apex GT Sport* (Balanced Sports Car)
  - *Titan R V8* (American Muscle)
  - *Venom V10 Super* (Supercar)
  - *Phantom E-Force* (Dual Electric Supercar)
  - *Juggernaut X* (Performance SUV)
  - *Aero Vision Hyper* (Track Hypercar)

- **Full Customization Garage Studio**:
  - Metallic, Matte, Gloss, Chameleon, & Chrome Paints
  - Custom GT Wings & Spoilers
  - Underglow Neon Lights
  - Alloy Rims & Window Tints

- **Game Modes**:
  - Quick Race
  - Championship Cup
  - Time Trial
  - Drift King Mode
  - Knockout Battle
  - Checkpoint Rush
  - Endless Highway
  - Free Roam

- **Web Audio Synthesizer**:
  - Procedural Engine RPM pitch audio
  - Turbo blow-off valve
  - Tire drift skid noise
  - Automotive dual-tone horn

- **Fallback Controls**:
  - Full keyboard & mouse controls available (`WASD` / Arrows, `Space` for drift, `Left Shift` for Nitro, `H` for horn, `L` for headlights).

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite
- **3D Engine**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **Gesture Recognition**: MediaPipe Hand Landmarker (`@mediapipe/tasks-vision`)
- **State Management**: Zustand (with LocalStorage persistence)
- **Audio Engine**: Web Audio API Sound Synthesizer
- **Styling**: Tailwind CSS, Lucide React Icons

---

## 📁 Project Structure

```
src/
  types/
    game.ts          # Types for cars, maps, game modes, achievements
    gesture.ts       # Landmark types, gesture states, controls inputs
  constants/
    cars.ts          # Vehicle specs, paint palettes, default customizations
    maps.ts          # 5 Environment definitions, spline points, surface physics
    gestures.ts      # Gesture descriptions, instructions, shortcuts
    achievements.ts  # Unlockable achievements
  stores/
    useGameStore.ts      # Game session state, lap times, positions, telemetry
    useSettingsStore.ts  # Audio, graphics, sensitivity settings
    useGestureStore.ts   # Active gesture, landmarks, calibration baseline
    useGarageStore.ts    # Unlocked cars, customization, coin balance
  services/
    audio/
      soundEngine.ts     # Web Audio API engine RPM, turbo, skid, horn
    gesture/
      handDetector.ts    # MediaPipe HandLandmarker initialization
      gestureClassifier.ts # 21 landmark classification & smoothing
    physics/
      vehiclePhysics.ts  # Custom 60 FPS vehicle physics engine
      aiController.ts    # Spline path-following AI racers
  hooks/
    useWebcam.ts         # Webcam video stream hook
    useKeyboardControls.ts # Keyboard fallback inputs
  components/
    game/
      GameCanvas.tsx     # Main R3F Canvas
      Car3D.tsx          # 3D procedural car model & customization
      ChaseCamera.tsx    # Chase camera with speed zoom & drift tilt
      TrackEnvironment.tsx # Track spline, scenery, barriers, gantries
      WeatherEffects.tsx # Rain, snow, fog particles
      OpponentCars3D.tsx # AI racers 3D meshes
    hud/
      RacingHUD.tsx      # Speedometer, RPM, gear, nitro, minimap, lap timer
      GestureOverlay.tsx # Live camera feed & hand skeleton overlay
      CalibrationModal.tsx # Neutral hand position calibration
    garage/
      GarageView.tsx     # 3D Showcase & Customization Studio
    ui/
      MainMenu.tsx       # Cyber-themed title menu
      MapSelectModal.tsx # Map picker
      ModeSelectModal.tsx # Game mode picker
      SettingsModal.tsx  # Graphics & sensitivity settings
      LeaderboardModal.tsx # Lap record rankings
      AchievementsModal.tsx # Progress & daily rewards
      RaceResultsModal.tsx # Victory podium & confetti
      PauseMenuModal.tsx # Pause menu
      TutorialModal.tsx  # Gesture guide
  App.tsx                # Main entry component
  main.tsx               # Application bootstrap
```

---

## ⚡ Setup & Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Dev Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

3. **Build for Production**:
   ```bash
   npm run build
   ```

---

## 🚀 Performance & Camera Troubleshooting

- **Webcam Access**: Grant camera permission when prompted. Make sure your hand is well-lit and clearly visible.
- **Calibration**: Perform **Hand Calibration** from the menu or before a race to calibrate your neutral steering center.
- **60+ FPS Optimization**: Frustum culling, procedural geometries, and exponential landmark smoothing ensure ultra-low input latency (<50ms).
