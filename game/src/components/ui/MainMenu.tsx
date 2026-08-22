import React from 'react';
import { useGameStore, GameScreen } from '../../stores/useGameStore';
import { useGestureStore } from '../../stores/useGestureStore';
import { soundEngine } from '../../services/audio/soundEngine';
import { Play, Wrench, Map, Trophy, Settings, HelpCircle, Award, Sparkles, Flame, Camera, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface MainMenuProps {
  onNavigate: (screen: GameScreen) => void;
  onQuickStart: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onNavigate, onQuickStart }) => {
  const { cameraPipelineStage, isHandDetected } = useGestureStore();

  return (
    <div id="main-menu-container" className="fixed inset-0 z-40 bg-slate-950 flex flex-col justify-between p-8 text-white overflow-hidden select-none">
      {/* Background Cyber Glow Gradients */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <Flame className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-black italic tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 font-mono">
            APEX MOTION
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Camera Status Badge */}
          <button
            onClick={() => {
              soundEngine.playUiClick();
              onNavigate('calibration');
            }}
            className={`flex items-center gap-2 p-2.5 px-4 rounded-2xl border text-xs font-bold uppercase tracking-wider backdrop-blur-md transition-all cursor-pointer ${
              isHandDetected || cameraPipelineStage === 'tracking_hand'
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-lg shadow-emerald-500/20'
                : cameraPipelineStage === 'camera_ready' || cameraPipelineStage === 'detecting_hand'
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                : cameraPipelineStage === 'error' || cameraPipelineStage === 'permission_denied'
                ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
                : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
            }`}
          >
            <Camera className="w-4 h-4" />
            {isHandDetected ? 'Camera Active (Hand Found)' :
             cameraPipelineStage === 'camera_ready' ? 'Camera Ready (Show Hand)' :
             cameraPipelineStage === 'error' || cameraPipelineStage === 'permission_denied' ? 'Camera Error (Click to Fix)' :
             'Initializing Camera...'}
          </button>

          <button
            id="menu-tutorial-btn"
            onClick={() => {
              soundEngine.playUiClick();
              onNavigate('tutorial');
            }}
            className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 p-3 px-5 rounded-2xl backdrop-blur-md transition-all cursor-pointer text-xs font-bold uppercase tracking-wider"
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            Gesture Guide
          </button>
        </div>
      </div>

      {/* Center Hero Title & Primary CTAs */}
      <div className="relative z-10 max-w-2xl my-auto">
        <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full p-2 px-4 text-xs font-bold uppercase tracking-widest text-cyan-400 mb-4">
          <Sparkles className="w-4 h-4 text-amber-400" />
          Next-Gen 3D Hand Gesture Racing
        </div>

        <h1 className="text-6xl font-black italic uppercase tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400 font-mono drop-shadow-[0_0_40px_rgba(255,255,255,0.2)]">
          APEX MOTION
        </h1>
        <p className="text-slate-300 text-sm mt-4 font-medium leading-relaxed max-w-lg">
          Drive hypercars at 300+ km/h using real-time webcam hand gestures. Steer, drift, and boost with total hands-free precision.
        </p>

        {/* CTAs */}
        <div className="flex items-center gap-4 mt-8">
          <button
            id="quick-start-race-btn"
            onClick={() => {
              soundEngine.playUiClick();
              onQuickStart();
            }}
            className="p-4 px-8 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-2xl font-black uppercase tracking-wider text-sm shadow-[0_0_35px_rgba(6,182,212,0.4)] transition-all cursor-pointer flex items-center gap-3 transform hover:scale-105"
          >
            <Play className="w-5 h-5 fill-white" />
            Start Race
          </button>

          <button
            id="garage-btn"
            onClick={() => {
              soundEngine.playUiClick();
              onNavigate('garage');
            }}
            className="p-4 px-8 bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 text-white rounded-2xl font-bold uppercase tracking-wider text-sm shadow-xl backdrop-blur-md transition-all cursor-pointer flex items-center gap-2"
          >
            <Wrench className="w-5 h-5 text-cyan-400" />
            Garage & Customs
          </button>
        </div>
      </div>

      {/* Bottom Quick Navigation Cards */}
      <div className="relative z-10 grid grid-cols-5 gap-3 max-w-5xl">
        {[
          { id: 'map_select', label: 'Select Track', icon: Map },
          { id: 'mode_select', label: 'Race Modes', icon: Trophy },
          { id: 'calibration', label: 'Calibrate Cam', icon: HelpCircle },
          { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
          { id: 'achievements', label: 'Achievements', icon: Award }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                soundEngine.playUiClick();
                onNavigate(item.id as GameScreen);
              }}
              className="p-4 bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl text-left backdrop-blur-md transition-all cursor-pointer hover:-translate-y-1"
            >
              <Icon className="w-5 h-5 text-cyan-400 mb-2" />
              <div className="text-xs font-bold uppercase text-white tracking-wider">{item.label}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
