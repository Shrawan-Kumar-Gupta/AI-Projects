import React from 'react';
import { useGameStore } from '../../stores/useGameStore';
import { GameMode } from '../../types/game';
import { soundEngine } from '../../services/audio/soundEngine';
import { ArrowLeft, Trophy, Flag, Timer, Wind, Zap, Clock, Compass, Shield } from 'lucide-react';

interface ModeSelectModalProps {
  onBack: () => void;
  onConfirmMode: (mode: GameMode) => void;
}

export const ModeSelectModal: React.FC<ModeSelectModalProps> = ({ onBack, onConfirmMode }) => {
  const { activeMode } = useGameStore();

  const modes: Array<{ id: GameMode; title: string; desc: string; icon: typeof Trophy }> = [
    { id: 'quick_race', title: 'Quick Race', desc: 'Standard 3-lap battle against 3 AI opponents.', icon: Flag },
    { id: 'championship', title: 'Championship Cup', desc: 'Multi-race Grand Prix tournament with leaderboard points.', icon: Trophy },
    { id: 'time_trial', title: 'Time Trial', desc: 'Race against the clock for record lap times.', icon: Timer },
    { id: 'drift_mode', title: 'Drift King Mode', desc: 'Score points by chaining long high-angle drifts.', icon: Wind },
    { id: 'knockout', title: 'Knockout Battle', desc: 'Last place racer eliminated every lap.', icon: Zap },
    { id: 'checkpoint_race', title: 'Checkpoint Rush', desc: 'Gain extra time at each checkpoint before timer hits zero.', icon: Clock },
    { id: 'endless_highway', title: 'Endless Highway', desc: 'Dodge traffic and cruise forever at high speeds.', icon: Compass },
    { id: 'free_roam', title: 'Free Roam', desc: 'Practice gestures and explore track freely.', icon: Shield }
  ];

  return (
    <div id="mode-select-modal" className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col justify-between p-8 text-white overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <button
          onClick={() => {
            soundEngine.playUiClick();
            onBack();
          }}
          className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-cyan-500/50 p-3 px-5 rounded-2xl cursor-pointer text-xs font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          Back
        </button>
        <h2 className="text-xl font-black italic uppercase tracking-wider text-cyan-400 font-mono">Select Game Mode</h2>
        <div className="w-24" />
      </div>

      <div className="grid grid-cols-4 gap-4 my-auto">
        {modes.map((mode) => {
          const Icon = mode.icon;
          const selected = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => {
                soundEngine.playUiClick();
                onConfirmMode(mode.id);
              }}
              className={`p-6 rounded-3xl border text-left transition-all cursor-pointer ${
                selected
                  ? 'bg-gradient-to-br from-cyan-950/90 to-slate-900 border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.3)] scale-105'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <div className="text-lg font-black text-white">{mode.title}</div>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{mode.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
