import React from 'react';
import { soundEngine } from '../../services/audio/soundEngine';
import { Play, RotateCcw, Home, Sliders } from 'lucide-react';

interface PauseMenuModalProps {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  onOpenSettings: () => void;
}

export const PauseMenuModal: React.FC<PauseMenuModalProps> = ({
  onResume,
  onRestart,
  onHome,
  onOpenSettings
}) => {
  return (
    <div id="pause-menu-modal" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-6 text-white">
      <div className="bg-slate-900 border border-cyan-500/30 rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl space-y-3">
        <h2 className="text-2xl font-black italic uppercase tracking-wider text-cyan-400 font-mono mb-4">GAME PAUSED</h2>

        <button
          id="resume-race-btn"
          onClick={() => {
            soundEngine.playUiClick();
            onResume();
          }}
          className="w-full p-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20"
        >
          <Play className="w-4 h-4 fill-white" />
          Resume Race
        </button>

        <button
          onClick={() => {
            soundEngine.playUiClick();
            onRestart();
          }}
          className="w-full p-3.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 text-cyan-400" />
          Restart Race
        </button>

        <button
          onClick={() => {
            soundEngine.playUiClick();
            onOpenSettings();
          }}
          className="w-full p-3.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sliders className="w-4 h-4 text-cyan-400" />
          Settings
        </button>

        <button
          onClick={() => {
            soundEngine.playUiClick();
            onHome();
          }}
          className="w-full p-3.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <Home className="w-4 h-4 text-cyan-400" />
          Main Menu
        </button>
      </div>
    </div>
  );
};
