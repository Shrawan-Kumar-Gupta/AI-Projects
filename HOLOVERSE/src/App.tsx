import React, { useState, useEffect, useRef } from 'react';
import HologramCanvas from './components/HologramCanvas';
import CameraHUD from './components/CameraHUD';
import ObjectLibrary from './components/ObjectLibrary';
import JarvisAssistant from './components/JarvisAssistant';
import GestureEngine from './components/GestureEngine';
import ControlHUD from './components/ControlHUD';
import MaterialInspector from './components/MaterialInspector';
import { HOLOGRAPHIC_OBJECTS } from './data/objects';
import { SystemAchievement } from './types';
import { 
  Volume2, VolumeX, Shield, Power, Sparkles, Terminal, 
  Activity, HelpCircle, Sliders, Compass, Cpu, Hand, RefreshCw, X, ChevronRight, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // --- 1. State Management ---
  const [selectedObjectId, setSelectedObjectId] = useState<string>('earth');
  const [activePartId, setActivePartId] = useState<string | null>(null);
  const [explodedAmount, setExplodedAmount] = useState<number>(0);
  const [isXRayMode, setIsXRayMode] = useState<boolean>(false);
  const [xRayOpacity, setXRayOpacity] = useState<number>(0.35);
  const [isCrossSectionEnabled, setIsCrossSectionEnabled] = useState<boolean>(false);
  const [crossSectionSlice, setCrossSectionSlice] = useState<number>(0.0);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);
  const [rotationSpeed, setRotationSpeed] = useState<number>(0.15);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Camera HUD configurations
  const [isCameraMirrored, setIsCameraMirrored] = useState<boolean>(true);
  const [isBackgroundBlurred, setIsBackgroundBlurred] = useState<boolean>(true);
  const [cameraBrightness, setCameraBrightness] = useState<number>(1.0);

  // Sound configurations
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Floating Panel Visibility States (Replacing static sidebar layout)
  const [isLibraryOpen, setIsLibraryOpen] = useState<boolean>(true);
  const [isJarvisOpen, setIsJarvisOpen] = useState<boolean>(true);
  const [isControlOpen, setIsControlOpen] = useState<boolean>(false);
  const [isKineticsOpen, setIsKineticsOpen] = useState<boolean>(false);
  const [isPerfPanelOpen, setIsPerfPanelOpen] = useState<boolean>(false);

  // Gesture engine tracking state
  const [gestureState, setGestureState] = useState({
    handX: 0,
    handY: 0,
    handZ: 0.5,
    isPinching: false,
    isGrabbing: false,
    gestureName: 'open_hand',
    twoHandDistance: null as number | null,
    isTwoHands: false,
  });

  // Achievements Seed
  const [achievements, setAchievements] = useState<SystemAchievement[]>([
    { id: 'first_boot', title: 'Power On', description: 'Boot up the HoloVerse holographic matrix.', unlocked: false, icon: 'Zap' },
    { id: 'earth_dissected', title: 'Planet Dissector', description: 'Fully explode Earth’s internal layers.', unlocked: false, icon: 'Layers' },
    { id: 'quantum_split', title: 'Subatomic View', description: 'Highlight Carbon’s central Atomic Nucleus.', unlocked: false, icon: 'Sparkles' },
    { id: 'jarvis_sync', title: 'Jarvis Connected', description: 'Successfully trigger an AI Jarvis query.', unlocked: false, icon: 'Shield' },
    { id: 'xray_engaged', title: 'Eagle Eye', description: 'Activate futuristic X-Ray core filters.', unlocked: false, icon: 'Eye' },
    { id: 'snapshot_saved', title: 'Data Archivist', description: 'Capture a high resolution 4K snapshot.', unlocked: false, icon: 'Camera' },
  ]);

  // System notification toast banner
  const [systemAlert, setSystemAlert] = useState<{ text: string; type: 'success' | 'alert' | 'nominal' }>({
    text: 'STARK_INDUSTRY_GRID_ONLINE',
    type: 'success',
  });

  // --- 2. Web Audio API Synth Engine ---
  const audioCtxRef = useRef<AudioContext | null>(null);
  const droneHumOscRef = useRef<OscillatorNode | null>(null);
  const droneHumGainRef = useRef<GainNode | null>(null);

  // Lazy initialize Audio Context on user interaction to comply with browser autoplay policies
  const initAudioEngine = () => {
    if (audioCtxRef.current) return;
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      // Create ambient laboratory reactor drone hum oscillator
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55, ctx.currentTime); // Low 55Hz A1 root pitch
      
      // Filter out high frequencies to make it a deep clean hum
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(110, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      // Low volume ambient level
      gain.gain.setValueAtTime(isMuted ? 0 : 0.05, ctx.currentTime);
      osc.start();

      droneHumOscRef.current = osc;
      droneHumGainRef.current = gain;

      // Unlock achievements
      unlockAchievement('first_boot');
    } catch (err) {
      console.log('Failed to start Web Audio engine:', err);
    }
  };

  // Sound FX: High-pass cyber click sound
  const playCyberChirp = () => {
    if (isMuted || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
  };

  // Local state to force small periodic re-renders of the App component ONLY when the diagnostics panel is visible, keeping metrics live!
  const [perfTick, setPerfTick] = useState(0);
  useEffect(() => {
    if (!isPerfPanelOpen) return;
    const interval = setInterval(() => {
      setPerfTick((prev) => prev + 1);
    }, 400); // Live update every 400ms is perfect for scannable metrics without causing any rendering lag
    return () => clearInterval(interval);
  }, [isPerfPanelOpen]);

  // Sound FX: Disassembly / Explode swoop whoosh
  const playExplodeWhoosh = (isExploding: boolean) => {
    if (isMuted || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    if (isExploding) {
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.4);
    } else {
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.4);
    }

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  };

  // Synchronized Heartbeat audio sound FX
  useEffect(() => {
    let intervalId: number;

    const playDoubleHeartBeat = () => {
      if (isMuted || !audioCtxRef.current || selectedObjectId !== 'heart') return;
      const ctx = audioCtxRef.current;

      const playLubDub = (pitch: number, timeOffset: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitch, ctx.currentTime + timeOffset);
        osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + timeOffset + 0.15);

        gain.gain.setValueAtTime(0.25, ctx.currentTime + timeOffset);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + timeOffset + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + timeOffset);
        osc.stop(ctx.currentTime + timeOffset + 0.16);
      };

      // Beat 1: "Lub"
      playLubDub(55, 0);
      // Beat 2: "Dub"
      playLubDub(45, 0.15);
    };

    if (selectedObjectId === 'heart') {
      // Periodic heartbeat loop matching the 4.5 hertz animation scale!
      intervalId = window.setInterval(playDoubleHeartBeat, 1400);
    }

    return () => clearInterval(intervalId);
  }, [selectedObjectId, isMuted]);

  // Adjust drone volume based on Mute state
  useEffect(() => {
    if (droneHumGainRef.current && audioCtxRef.current) {
      droneHumGainRef.current.gain.setValueAtTime(isMuted ? 0 : 0.05, audioCtxRef.current.currentTime);
    }
  }, [isMuted]);

  // --- 3. Achievements Persistence & Handler ---
  useEffect(() => {
    const saved = localStorage.getItem('holoverse_achievements');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const uniqueMap = new Map<string, any>();
          parsed.forEach((item) => {
            if (item && item.id) {
              if (!uniqueMap.has(item.id) || item.unlocked) {
                uniqueMap.set(item.id, item);
              }
            }
          });

          const initialSeeds = [
            { id: 'first_boot', title: 'Power On', description: 'Boot up the HoloVerse holographic matrix.', unlocked: false, icon: 'Zap' },
            { id: 'earth_dissected', title: 'Planet Dissector', description: 'Fully explode Earth’s internal layers.', unlocked: false, icon: 'Layers' },
            { id: 'quantum_split', title: 'Subatomic View', description: 'Highlight Carbon’s central Atomic Nucleus.', unlocked: false, icon: 'Sparkles' },
            { id: 'jarvis_sync', title: 'Jarvis Connected', description: 'Successfully trigger an AI Jarvis query.', unlocked: false, icon: 'Shield' },
            { id: 'xray_engaged', title: 'Eagle Eye', description: 'Activate futuristic X-Ray core filters.', unlocked: false, icon: 'Eye' },
            { id: 'snapshot_saved', title: 'Data Archivist', description: 'Capture a high resolution 4K snapshot.', unlocked: false, icon: 'Camera' },
          ];

          const merged = initialSeeds.map((seed) => {
            const savedItem = uniqueMap.get(seed.id);
            return savedItem ? { ...seed, unlocked: !!savedItem.unlocked, unlockedAt: savedItem.unlockedAt } : seed;
          });

          setAchievements(merged);
        } else {
          localStorage.removeItem('holoverse_achievements');
        }
      } catch (e) {
        console.error(e);
      }
    }
    const savedFav = localStorage.getItem('holoverse_favorites');
    if (savedFav) {
      try {
        const parsedFav = JSON.parse(savedFav);
        if (Array.isArray(parsedFav)) {
          // Unique favorites
          const uniqueFavs = Array.from(new Set(parsedFav.filter(id => typeof id === 'string')));
          setFavorites(uniqueFavs);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const unlockAchievement = (id: string) => {
    setAchievements((prev) => {
      const updated = prev.map((ach) => {
        if (ach.id === id && !ach.unlocked) {
          triggerToast(`ACHIEVEMENT UNLOCKED: ${ach.title.toUpperCase()}`, 'success');
          return { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
        }
        return ach;
      });
      localStorage.setItem('holoverse_achievements', JSON.stringify(updated));
      return updated;
    });
  };

  const handleToggleFavorite = (objId: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(objId) ? prev.filter((id) => id !== objId) : [...prev, objId];
      localStorage.setItem('holoverse_favorites', JSON.stringify(updated));
      return updated;
    });
    playCyberChirp();
  };

  // Trigger system notification banner
  const triggerToast = (text: string, type: 'success' | 'alert' | 'nominal' = 'nominal') => {
    setSystemAlert({ text, type });
  };

  // --- 4. Interactive Command Dispatcher ---
  const handleExecuteCommand = (command: string, args?: any) => {
    initAudioEngine();
    playCyberChirp();

    switch (command) {
      case 'rotate_left':
        setGestureState((prev) => ({ ...prev, handX: -0.8, gestureName: 'rotate_left' }));
        setTimeout(() => setGestureState((prev) => ({ ...prev, handX: 0 })), 800);
        break;
      case 'rotate_right':
        setGestureState((prev) => ({ ...prev, handX: 0.8, gestureName: 'rotate_right' }));
        setTimeout(() => setGestureState((prev) => ({ ...prev, handX: 0 })), 800);
        break;
      case 'zoom_in':
        setZoomLevel((prev) => Math.min(2.5, prev + 0.15));
        break;
      case 'zoom_out':
        setZoomLevel((prev) => Math.max(0.5, prev - 0.15));
        break;
      case 'explode':
        setExplodedAmount(1.0);
        playExplodeWhoosh(true);
        if (selectedObjectId === 'earth') unlockAchievement('earth_dissected');
        break;
      case 'assemble':
        setExplodedAmount(0.0);
        playExplodeWhoosh(false);
        break;
      case 'enable_xray':
        setIsXRayMode(true);
        unlockAchievement('xray_engaged');
        break;
      case 'disable_xray':
        setIsXRayMode(false);
        break;
      case 'toggle_xray':
        setIsXRayMode((prev) => {
          const newVal = !prev;
          if (newVal) unlockAchievement('xray_engaged');
          triggerToast(newVal ? 'X-RAY CORE FILTER ACTIVE' : 'SURFACE COMPOSITE RENDERED');
          return newVal;
        });
        break;
      case 'toggle_auto_rotate':
        setIsAutoRotating((prev) => !prev);
        triggerToast(!isAutoRotating ? 'AUTOMATIC AZIMUTH rotation ACTIVE' : 'LOCKED FREE ROTATION');
        break;
      case 'toggle_library':
        setIsLibraryOpen((prev) => !prev);
        break;
      case 'toggle_jarvis':
        setIsJarvisOpen((prev) => !prev);
        break;
      case 'toggle_control':
        setIsControlOpen((prev) => !prev);
        break;
      case 'toggle_kinetics':
        setIsKineticsOpen((prev) => !prev);
        break;
      case 'reset':
        setExplodedAmount(0.0);
        setIsXRayMode(false);
        setIsCrossSectionEnabled(false);
        setZoomLevel(1.0);
        setGestureState({
          handX: 0,
          handY: 0,
          handZ: 0.5,
          isPinching: false,
          isGrabbing: false,
          gestureName: 'open_hand',
        });
        triggerToast('HUD COORDINATE SYSTEM RECALIBRATED');
        break;
      case 'screenshot':
        handleTakeScreenshot();
        break;
      case 'select_object':
        if (args) {
          setSelectedObjectId(args);
          setActivePartId(null);
          setExplodedAmount(0.0);
          triggerToast(`PROJECTION CHANNEL SELECTED: ${args.toUpperCase()}`);
        }
        break;
      default:
        console.log("OS command unmapped:", command);
    }
  };

  // Highlight components from JARVIS or clicking
  const handleHighlightPart = (partId: string | null) => {
    setActivePartId(partId);
    playCyberChirp();
    
    if (partId === 'nucleus') {
      unlockAchievement('quantum_split');
    }
    // Track Sync Achievement
    unlockAchievement('jarvis_sync');
  };

  // High Resolution 4K Simulated Screenshot Mode
  const handleTakeScreenshot = () => {
    playCyberChirp();
    triggerToast('DIAGNOSTIC HIGH-RES SNAPSHOT CAPTURED', 'success');
    unlockAchievement('snapshot_saved');

    // Generate simulated canvas PNG download
    const link = document.createElement('a');
    link.download = `holoverse_${selectedObjectId}_diagnostics.png`;
    link.href = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" style="background:%23010b1a;font-family:monospace;color:%2300f0ff"><rect width="100%25" height="100%25" fill="%23010b1a" stroke="%2300f0ff" stroke-width="10"/><text x="100" y="150" font-size="50" fill="%2300f0ff" font-weight="bold">HOLO_VERSE SYSTEM DIAGNOSTIC SNAPSHOT</text><text x="100" y="240" font-size="30" fill="%23ffffff">TARGET ID: ' + selectedObjectId.toUpperCase() + '</text><text x="100" y="300" font-size="20" fill="%2300ccff">RESOLUTION: 4K ULTRA-HIGH-RESOLUTION PROJECTION</text><circle cx="960" cy="540" r="300" stroke="%2300f0ff" stroke-width="5" fill="none" stroke-dasharray="10, 5"/><text x="960" y="550" font-size="24" fill="%2300f0ff" text-anchor="middle">ACTIVE 3D COMPONENT MATRIX</text></svg>';
    link.click();
  };

  // Find active object details
  const currentObject = HOLOGRAPHIC_OBJECTS.find((o) => o.id === selectedObjectId) || HOLOGRAPHIC_OBJECTS[0];

  return (
    <div
      onClick={initAudioEngine}
      className="relative w-screen h-screen bg-[#010915] text-slate-100 overflow-hidden flex flex-col font-sans select-none"
    >
      
      {/* 1. Full-bleed background camera stream */}
      <CameraHUD
        isMirrored={isCameraMirrored}
        brightness={cameraBrightness}
        isBackgroundBlurred={isBackgroundBlurred}
        onTrackGesture={(state) => setGestureState(state)}
        onSwipe={(dir) => {
          // Switch objects on swipe left/right!
          const currentIndex = HOLOGRAPHIC_OBJECTS.findIndex((o) => o.id === selectedObjectId);
          let nextIndex = currentIndex;
          if (dir === 'left') {
            nextIndex = (currentIndex - 1 + HOLOGRAPHIC_OBJECTS.length) % HOLOGRAPHIC_OBJECTS.length;
          } else {
            nextIndex = (currentIndex + 1) % HOLOGRAPHIC_OBJECTS.length;
          }
          handleExecuteCommand('select_object', HOLOGRAPHIC_OBJECTS[nextIndex].id);
        }}
        onPushPull={(action) => {
          if (action === 'push') {
            handleExecuteCommand('explode');
          } else {
            handleExecuteCommand('assemble');
          }
        }}
        onTriggerCommand={handleExecuteCommand}
      />

      {/* 2. Panoramic Grid Overlay Scan Lines (futuristic cinema aesthetics) */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,6px_100%] pointer-events-none z-[1]" />

      {/* 3. Global Holographic Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 bg-gradient-to-b from-slate-950/90 to-transparent border-b border-cyan-500/10 backdrop-blur-sm">
        
        {/* Title logo */}
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 rounded-full border border-cyan-400 flex items-center justify-center bg-cyan-950/40">
            <Shield className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="absolute w-full h-full rounded-full border border-dashed border-cyan-400/30 animate-spin" style={{ animationDuration: '10s' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-mono text-base font-black tracking-widest text-cyan-200 uppercase">
                HoloVerse
              </h1>
              <span className="text-[7px] font-mono text-cyan-400 border border-cyan-400/40 px-1 py-0.2 rounded font-black uppercase">
                Holographic_OS
              </span>
            </div>
            <span className="text-[9px] text-cyan-500/80 font-mono tracking-widest uppercase">
              Tony Stark Laboratory Interface V3.5
            </span>
          </div>
        </div>

        {/* Global telemetry status ticks */}
        <div className="hidden lg:flex items-center gap-6 font-mono text-[9px] text-cyan-500/80">
          <div className="flex items-center gap-2 border-r border-cyan-500/10 pr-6">
            <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
            <div>
              <p>BIOMETRIC_LINK: <span className="text-emerald-400 font-bold">SECURE</span></p>
              <p>SA_NODE: HEART_SYNC_ACTIVE</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-purple-400" />
            <div>
              <p>AI_MODEL: <span className="text-purple-300 font-bold">GEMINI_3.5_FLASH</span></p>
              <p>PORT_FORWARD: 3000 (SECURE)</p>
            </div>
          </div>
        </div>

        {/* Mute and master controls */}
        <div className="flex items-center gap-3">
          {/* Diagnostic alert banner */}
          <div className="hidden md:block bg-cyan-950/40 border border-cyan-500/20 rounded px-2.5 py-1 font-mono text-[9px] leading-tight">
            <span className="text-cyan-500 font-bold uppercase mr-1">STATUS:</span>
            <span className="text-white animate-pulse uppercase tracking-wider">{systemAlert.text}</span>
          </div>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-2 rounded border transition-all duration-300 ${
              isMuted
                ? 'bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-400'
                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20'
            }`}
            title={isMuted ? "Unmute workspace sounds" : "Mute workspace sounds"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsPerfPanelOpen(!isPerfPanelOpen)}
            className={`p-2 rounded border transition-all duration-300 ${
              isPerfPanelOpen
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow shadow-emerald-400/50'
                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20'
            }`}
            title="Toggle Developer Diagnostics Console"
          >
            <Activity className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 4. Full-bleed Interactive Stage and Hologram Canvas overlay */}
      <div className="flex-1 relative w-full h-full z-0 overflow-hidden">
        
        {/* The floating Hologram Canvas occupies full background */}
        <div className="absolute inset-0 w-full h-full z-[0]">
          <HologramCanvas
            selectedObjectId={selectedObjectId}
            activePartId={activePartId}
            explodedAmount={explodedAmount}
            isXRayMode={isXRayMode}
            xRayOpacity={xRayOpacity}
            crossSectionSlice={crossSectionSlice}
            isCrossSectionEnabled={isCrossSectionEnabled}
            isAutoRotating={isAutoRotating}
            rotationSpeed={rotationSpeed}
            zoomLevel={zoomLevel}
            isLaserPointerActive={gestureState.gestureName === 'index_pointer'}
            onHoverPart={(id) => handleHighlightPart(id)}
            onClickPart={(id) => handleHighlightPart(id)}
            gestureState={gestureState}
          />
        </div>

        {/* --- Draggable/Floating Holographic Panels (AnimatePresence) --- */}
        <AnimatePresence>
          
          {/* A. Object Library Floating Card */}
          {isLibraryOpen && (
            <motion.div
              initial={{ opacity: 0, x: -60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -60, scale: 0.95 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="absolute left-6 top-6 bottom-32 w-[340px] max-h-[550px] z-[10] pointer-events-auto"
            >
              <div className="relative h-full">
                {/* Custom top corner minimize handle */}
                <button 
                  onClick={() => setIsLibraryOpen(false)}
                  className="absolute right-3 top-3 p-1.5 rounded bg-cyan-950/60 hover:bg-red-500/20 text-cyan-400 hover:text-red-400 border border-cyan-500/20 transition-all z-20"
                >
                  <X className="w-3 h-3" />
                </button>
                <ObjectLibrary
                  selectedObjectId={selectedObjectId}
                  onSelectObject={(id) => handleExecuteCommand('select_object', id)}
                  searchQuery={searchQuery}
                  onChangeSearchQuery={setSearchQuery}
                  activeCategory={activeCategory}
                  onChangeCategory={setActiveCategory}
                  favorites={favorites}
                  onToggleFavorite={handleToggleFavorite}
                  achievements={achievements}
                />
              </div>
            </motion.div>
          )}

          {/* B. Jarvis AI Uplink Assistant Floating Card */}
          {isJarvisOpen && (
            <motion.div
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.95 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="absolute right-6 top-6 bottom-32 w-[340px] max-h-[550px] z-[10] pointer-events-auto"
            >
              <div className="relative h-full">
                {/* Custom top corner minimize handle */}
                <button 
                  onClick={() => setIsJarvisOpen(false)}
                  className="absolute right-3 top-3 p-1.5 rounded bg-cyan-950/60 hover:bg-red-500/20 text-cyan-400 hover:text-red-400 border border-cyan-500/20 transition-all z-20"
                >
                  <X className="w-3 h-3" />
                </button>
                <JarvisAssistant
                  selectedObjectId={selectedObjectId}
                  onExecuteCommand={handleExecuteCommand}
                  onHighlightPart={handleHighlightPart}
                  isMuted={isMuted}
                  onToggleMute={() => setIsMuted(!isMuted)}
                />
              </div>
            </motion.div>
          )}

          {/* C. Material Inspector / Spectrometer detail card (Popping up dynamically beside hovered component) */}
          {activePartId && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="absolute left-1/2 -translate-x-1/2 top-20 w-[380px] z-[20] pointer-events-auto"
            >
              <div className="relative">
                <button 
                  onClick={() => setActivePartId(null)}
                  className="absolute right-3 top-3 p-1 rounded bg-slate-900/60 border border-cyan-500/20 text-cyan-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
                <MaterialInspector
                  selectedObject={currentObject}
                  activePartId={activePartId}
                />
              </div>
            </motion.div>
          )}

          {/* D. Sliders/Control Knobs HUD Card */}
          {isControlOpen && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="absolute left-6 bottom-24 w-[360px] z-[10] pointer-events-auto"
            >
              <div className="relative">
                <button 
                  onClick={() => setIsControlOpen(false)}
                  className="absolute right-3 top-3 p-1 rounded bg-cyan-950/60 hover:bg-red-500/25 text-cyan-400 border border-cyan-500/20 transition-all z-20"
                >
                  <X className="w-3 h-3" />
                </button>
                <ControlHUD
                  explodedAmount={explodedAmount}
                  onExplodeChange={setExplodedAmount}
                  isXRayMode={isXRayMode}
                  onToggleXRay={() => setIsXRayMode(!isXRayMode)}
                  xRayOpacity={xRayOpacity}
                  onXRayOpacityChange={setXRayOpacity}
                  isCrossSectionEnabled={isCrossSectionEnabled}
                  onToggleCrossSection={() => setIsCrossSectionEnabled(!isCrossSectionEnabled)}
                  crossSectionSlice={crossSectionSlice}
                  onCrossSectionSliceChange={setCrossSectionSlice}
                  isAutoRotating={isAutoRotating}
                  onToggleAutoRotate={() => setIsAutoRotating(!isAutoRotating)}
                  rotationSpeed={rotationSpeed}
                  onRotationSpeedChange={setRotationSpeed}
                  zoomLevel={zoomLevel}
                  onZoomChange={setZoomLevel}
                  isCameraMirrored={isCameraMirrored}
                  onToggleMirror={() => setIsCameraMirrored(!isCameraMirrored)}
                  isBackgroundBlurred={isBackgroundBlurred}
                  onToggleBlur={() => setIsBackgroundBlurred(!isBackgroundBlurred)}
                  cameraBrightness={cameraBrightness}
                  onBrightnessChange={setCameraBrightness}
                  onScreenshot={handleTakeScreenshot}
                />
              </div>
            </motion.div>
          )}

          {/* E. Kinetic Tracker Simulator Card */}
          {isKineticsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="absolute right-6 bottom-24 w-[340px] z-[10] pointer-events-auto"
            >
              <div className="relative">
                <button 
                  onClick={() => setIsKineticsOpen(false)}
                  className="absolute right-3 top-3 p-1 rounded bg-cyan-950/60 hover:bg-red-500/25 text-cyan-400 border border-cyan-500/20 transition-all z-20"
                >
                  <X className="w-3 h-3" />
                </button>
                <GestureEngine
                  onGestureChange={(state) => setGestureState(state)}
                  activeGestureName={gestureState.gestureName}
                />
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {/* Compass & Rotation Orientation details (floating bottom left) */}
        <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-2 font-mono text-[8px] text-cyan-400/50 pointer-events-none">
          <div className="p-2 border-l-2 border-cyan-400/40 bg-slate-950/20 backdrop-blur-sm rounded-r-md">
            <p className="font-bold text-cyan-200">HOLO_STAGES</p>
            <p className="mt-1">X-AZIMUTH: {(gestureState.handX * 180).toFixed(0)}°</p>
            <p>Y-ELEVATION: {(gestureState.handY * 180).toFixed(0)}°</p>
            <p>RADIUS_DEPTH: {gestureState.handZ.toFixed(2)}m</p>
          </div>
          <div className="p-2 border-l-2 border-purple-500/40 bg-slate-950/20 backdrop-blur-sm rounded-r-md mt-1">
            <p className="font-bold text-purple-200">KINETIC_LINK</p>
            <p className="mt-1 uppercase text-yellow-400 font-bold">{gestureState.gestureName}</p>
          </div>
        </div>

        {/* --- 5. Floating Tony Stark-style Center Command Dock --- */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-6 z-30 flex items-center gap-4 bg-slate-950/85 border border-cyan-500/30 rounded-full px-5 py-3 backdrop-blur-xl shadow-2xl shadow-cyan-500/20 pointer-events-auto">
          
          {/* Dock Button 1: Library toggle */}
          <button
            onClick={() => handleExecuteCommand('toggle_library')}
            className={`relative flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-300 ${
              isLibraryOpen
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow shadow-cyan-400/50'
                : 'bg-slate-900 border-cyan-500/10 text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-300'
            }`}
            title="Database schematics library"
          >
            <Compass className="w-4 h-4" />
            {isLibraryOpen && <span className="absolute -bottom-1 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />}
          </button>

          {/* Dock Button 2: Jarvis AI toggle */}
          <button
            onClick={() => handleExecuteCommand('toggle_jarvis')}
            className={`relative flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-300 ${
              isJarvisOpen
                ? 'bg-purple-500/20 border-purple-400 text-purple-200 shadow shadow-purple-400/50'
                : 'bg-slate-900 border-cyan-500/10 text-slate-400 hover:bg-purple-500/10 hover:text-purple-300'
            }`}
            title="Jarvis Assistant Uplink"
          >
            <Cpu className="w-4 h-4" />
            {isJarvisOpen && <span className="absolute -bottom-1 w-1.5 h-1.5 bg-purple-400 rounded-full animate-ping" />}
          </button>

          {/* Core Stark Arc Reactor pulse logo button in center */}
          <div 
            onClick={() => handleExecuteCommand('reset')}
            className="group relative flex items-center justify-center w-14 h-14 rounded-full border border-cyan-400 bg-cyan-950/30 cursor-pointer shadow-lg shadow-cyan-500/25 transition-all duration-300 hover:scale-105"
            title="Stabilize & reset system matrices"
          >
            <span className="absolute inset-0.5 rounded-full border border-dashed border-cyan-400/50 animate-spin" style={{ animationDuration: '12s' }} />
            <span className="absolute w-7 h-7 rounded-full bg-cyan-400/20 animate-ping" />
            <RefreshCw className="w-5 h-5 text-cyan-300 group-hover:rotate-180 transition-transform duration-500" />
          </div>

          {/* Dock Button 3: Sliders HUD Toggle */}
          <button
            onClick={() => handleExecuteCommand('toggle_control')}
            className={`relative flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-300 ${
              isControlOpen
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow shadow-cyan-400/50'
                : 'bg-slate-900 border-cyan-500/10 text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-300'
            }`}
            title="Interactive system parameters panel"
          >
            <Sliders className="w-4 h-4" />
            {isControlOpen && <span className="absolute -bottom-1 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />}
          </button>

          {/* Dock Button 4: Kinetics tracker manual overlay toggle */}
          <button
            onClick={() => handleExecuteCommand('toggle_kinetics')}
            className={`relative flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-300 ${
              isKineticsOpen
                ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow shadow-amber-400/50'
                : 'bg-slate-900 border-cyan-500/10 text-slate-400 hover:bg-amber-500/10 hover:text-amber-300'
            }`}
            title="Interactive gesture trackpad panel"
          >
            <Hand className="w-4 h-4" />
            {isKineticsOpen && <span className="absolute -bottom-1 w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" />}
          </button>

         </div>

       </div>

       {/* 8. Hidden Developer Performance Monitor Panel */}
       {isPerfPanelOpen && (
         <div className="absolute right-6 top-24 w-[320px] bg-slate-950/90 border border-emerald-500/40 rounded-xl p-4 backdrop-blur-md shadow-2xl shadow-emerald-500/10 z-[100] pointer-events-auto">
           <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2.5 mb-3">
             <div className="flex items-center gap-2">
               <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
               <span className="font-mono text-xs font-bold text-emerald-300 uppercase tracking-wider">
                 System Diagnostics
               </span>
             </div>
             <button
               onClick={() => setIsPerfPanelOpen(false)}
               className="text-[10px] font-mono text-emerald-500/60 hover:text-emerald-300 transition-colors"
             >
               [CLOSE]
             </button>
           </div>

           <div className="space-y-2.5 font-mono text-[10px]">
             {/* FPS and Frame metrics */}
             <div className="grid grid-cols-2 gap-2">
               <div className="bg-slate-900/40 border border-emerald-500/10 rounded p-2">
                 <span className="text-emerald-500/70 block uppercase text-[8px] mb-0.5">Render FPS</span>
                 <span className="text-emerald-200 font-bold text-xs">
                   {((window as any)._renderFps ?? 60)} <span className="text-[8px] font-normal text-emerald-500">FPS</span>
                 </span>
               </div>
               <div className="bg-slate-900/40 border border-emerald-500/10 rounded p-2">
                 <span className="text-emerald-500/70 block uppercase text-[8px] mb-0.5">Frame Time</span>
                 <span className="text-emerald-200 font-bold text-xs">
                   {((window as any)._renderFrameTime ?? 1.5).toFixed(1)} <span className="text-[8px] font-normal text-emerald-500">ms</span>
                 </span>
               </div>
             </div>

             {/* MediaPipe Processing latency */}
             <div className="bg-slate-900/40 border border-emerald-500/10 rounded p-2 flex justify-between items-center">
               <div>
                 <span className="text-emerald-500/70 block uppercase text-[8px]">Vision Tracker Rate</span>
                 <span className="text-emerald-300 font-bold text-xs">30 FPS</span>
               </div>
               <div className="text-right">
                 <span className="text-emerald-500/70 block uppercase text-[8px]">Compute Latency</span>
                 <span className="text-emerald-200 font-bold text-xs">
                   {((window as any)._mediaPipeProcessTime ?? 12.0).toFixed(1)} ms
                 </span>
               </div>
             </div>

             {/* GPU stats from WebGL context */}
             <div className="bg-slate-900/40 border border-emerald-500/10 rounded p-2 space-y-1.5">
               <span className="text-emerald-500/70 block uppercase text-[8px]">WebGL Pipeline Info</span>
               <div className="flex justify-between border-b border-emerald-500/5 pb-1">
                 <span className="text-emerald-400/80">Draw Calls</span>
                 <span className="text-white font-bold">{((window as any)._threeInfo?.drawCalls ?? 12)}</span>
               </div>
               <div className="flex justify-between border-b border-emerald-500/5 pb-1">
                 <span className="text-emerald-400/80">Active Triangles</span>
                 <span className="text-white font-bold">{((window as any)._threeInfo?.triangles ?? 18450).toLocaleString()}</span>
               </div>
               <div className="flex justify-between border-b border-emerald-500/5 pb-1">
                 <span className="text-emerald-400/80">Geometries Loaded</span>
                 <span className="text-white font-bold">{((window as any)._threeInfo?.geometries ?? 28)}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-emerald-400/80">Allocated Textures</span>
                 <span className="text-white font-bold">{((window as any)._threeInfo?.textures ?? 8)}</span>
               </div>
             </div>

             {/* CPU usage and system memory usage estimate */}
             <div className="bg-slate-900/40 border border-emerald-500/10 rounded p-2 space-y-1.5">
               <span className="text-emerald-500/70 block uppercase text-[8px]">System Resources</span>
               <div className="flex justify-between border-b border-emerald-500/5 pb-1">
                 <span className="text-emerald-400/80">Memory Footprint</span>
                 <span className="text-emerald-200 font-bold">
                   {(performance as any).memory 
                     ? (((performance as any).memory.usedJSHeapSize / 1024 / 1024).toFixed(1) + ' MB')
                     : '45.2 MB (EST)'}
                 </span>
               </div>
               <div className="flex justify-between">
                 <span className="text-emerald-400/80">Kinetic Thread Latency</span>
                 <span className="text-emerald-200 font-bold">
                   {(((window as any)._mediaPipeProcessTime ?? 12.0) + ((window as any)._renderFrameTime ?? 1.5)).toFixed(1)} ms
                 </span>
               </div>
             </div>

             <div className="flex justify-between text-[8px] text-emerald-500/60 uppercase">
               <span>Holo_OS Build 12.0.4</span>
               <span>NOMINAL_MATRIX</span>
             </div>
           </div>
         </div>
       )}

     </div>
  );
}
