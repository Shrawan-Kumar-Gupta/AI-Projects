import React, { useEffect, useState } from 'react';
import { useGameStore } from './stores/useGameStore';
import { useGestureStore } from './stores/useGestureStore';
import { useSettingsStore } from './stores/useSettingsStore';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { ControlInputs } from './types/gesture';

// Components
import { PersistentCamera } from './components/hud/PersistentCamera';
import { DebugOverlay } from './components/hud/DebugOverlay';
import { MainMenu } from './components/ui/MainMenu';
import { GarageView } from './components/garage/GarageView';
import { MapSelectModal } from './components/ui/MapSelectModal';
import { ModeSelectModal } from './components/ui/ModeSelectModal';
import { CalibrationModal } from './components/hud/CalibrationModal';
import { LeaderboardModal } from './components/ui/LeaderboardModal';
import { AchievementsModal } from './components/ui/AchievementsModal';
import { TutorialModal } from './components/ui/TutorialModal';
import { GameCanvas } from './components/game/GameCanvas';
import { RacingHUD } from './components/hud/RacingHUD';
import { GestureOverlay } from './components/hud/GestureOverlay';
import { PauseMenuModal } from './components/ui/PauseMenuModal';
import { RaceResultsModal } from './components/ui/RaceResultsModal';
import { SettingsModal } from './components/ui/SettingsModal';

export default function App() {
  const {
    currentScreen,
    setScreen,
    activeMode,
    activeMapId,
    startRaceSession,
    raceStatus,
    pauseGame,
    resumeGame,
    restartRace
  } = useGameStore();

  const gestureState = useGestureStore();
  const { showGestureOverlay, showDebugOverlay } = useSettingsStore();
  const keyboardControls = useKeyboardControls();
  const [showSettings, setShowSettings] = useState(false);

  const activeGesture = gestureState.currentGesture;

  // Combine Gesture + Keyboard Controls (Keyboard acts as immediate fallback/override)
  const controlInputs: ControlInputs = {
    steering: keyboardControls.steering !== 0 ? keyboardControls.steering : gestureState.steeringValue,
    throttle: keyboardControls.throttle > 0 ? keyboardControls.throttle : activeGesture === 'accelerate' ? 1 : 0,
    brake: keyboardControls.brake > 0 ? keyboardControls.brake : activeGesture === 'brake' ? 1 : 0,
    reverse: keyboardControls.reverse || activeGesture === 'reverse',
    nitro: keyboardControls.nitro || activeGesture === 'nitro',
    drift: keyboardControls.drift || activeGesture === 'drift',
    horn: keyboardControls.horn || activeGesture === 'horn',
    headlights: keyboardControls.headlights || activeGesture === 'headlights',
    changeCameraTrigger: keyboardControls.changeCameraTrigger || activeGesture === 'change_camera',
    pauseTrigger: keyboardControls.pauseTrigger || activeGesture === 'pause',
    restartTrigger: keyboardControls.restartTrigger || activeGesture === 'restart'
  };

  // Keyboard Pause Trigger
  useEffect(() => {
    if (keyboardControls.pauseTrigger && raceStatus === 'racing') {
      pauseGame();
    }
  }, [keyboardControls.pauseTrigger, pauseGame, raceStatus]);

  return (
    <div className="w-screen h-screen relative bg-slate-950 font-sans antialiased overflow-hidden select-none text-white">
      {/* 0. Persistent Root Camera Pipeline & Video Manager */}
      <PersistentCamera />

      {/* Developer Debug Diagnostics Overlay (Toggleable via F2 or Settings) */}
      {(showDebugOverlay || gestureState.debugMetrics.showDebugOverlay) && (
        <DebugOverlay onClose={() => useSettingsStore.setState({ showDebugOverlay: false })} />
      )}

      {/* 1. Main Menu Screen */}
      {currentScreen === 'main_menu' && (
        <MainMenu
          onNavigate={(screen) => setScreen(screen)}
          onQuickStart={() => startRaceSession(activeMode, activeMapId)}
        />
      )}

      {/* 2. Garage View */}
      {currentScreen === 'garage' && (
        <GarageView onBackToMenu={() => setScreen('main_menu')} />
      )}

      {/* 3. Map Selector */}
      {currentScreen === 'map_select' && (
        <MapSelectModal
          onBack={() => setScreen('main_menu')}
          onConfirmMap={(mapId) => {
            useGameStore.setState({ activeMapId: mapId });
            setScreen('main_menu');
          }}
        />
      )}

      {/* 4. Mode Selector */}
      {currentScreen === 'mode_select' && (
        <ModeSelectModal
          onBack={() => setScreen('main_menu')}
          onConfirmMode={(mode) => {
            useGameStore.setState({ activeMode: mode });
            setScreen('main_menu');
          }}
        />
      )}

      {/* 5. Calibration Overlay */}
      {currentScreen === 'calibration' && (
        <CalibrationModal onComplete={() => setScreen('main_menu')} />
      )}

      {/* 6. Leaderboard */}
      {currentScreen === 'leaderboard' && (
        <LeaderboardModal onBack={() => setScreen('main_menu')} />
      )}

      {/* 7. Achievements */}
      {currentScreen === 'achievements' && (
        <AchievementsModal onBack={() => setScreen('main_menu')} />
      )}

      {/* 8. Tutorial */}
      {currentScreen === 'tutorial' && (
        <TutorialModal onBack={() => setScreen('main_menu')} />
      )}

      {/* 9. Active 3D Racing Gameplay Canvas */}
      {currentScreen === 'playing' && (
        <div className="w-full h-full relative">
          <GameCanvas controlInputs={controlInputs} />
          <RacingHUD onPause={pauseGame} />
          {showGestureOverlay && <GestureOverlay />}
        </div>
      )}

      {/* Modals over gameplay */}
      {raceStatus === 'paused' && (
        <PauseMenuModal
          onResume={resumeGame}
          onRestart={restartRace}
          onHome={() => {
            resumeGame();
            setScreen('main_menu');
          }}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {raceStatus === 'finished' && (
        <RaceResultsModal
          onRestart={restartRace}
          onHome={() => setScreen('main_menu')}
        />
      )}

      {showSettings && (
        <SettingsModal onBack={() => setShowSettings(false)} />
      )}
    </div>
  );
};
