import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useGameStore } from '../../stores/useGameStore';
import { useGarageStore } from '../../stores/useGarageStore';
import { formatRaceTime } from '../../utils/formatters';
import { soundEngine } from '../../services/audio/soundEngine';
import { Trophy, RotateCcw, Home, Sparkles, Flag, Award } from 'lucide-react';

interface RaceResultsModalProps {
  onRestart: () => void;
  onHome: () => void;
}

export const RaceResultsModal: React.FC<RaceResultsModalProps> = ({ onRestart, onHome }) => {
  const { playerPosition, totalRaceTime, bestLapTime, lapHistory, activeMode } = useGameStore();
  const { addCoins, addXp } = useGarageStore();

  const isPodium = playerPosition <= 3;
  const rewardCoins = playerPosition === 1 ? 3500 : playerPosition === 2 ? 2000 : 1000;
  const rewardXp = playerPosition === 1 ? 1200 : 800;

  useEffect(() => {
    // Add coins & XP
    addCoins(rewardCoins);
    addXp(rewardXp);

    if (isPodium) {
      // Fire victory confetti burst
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch {}
    }
  }, [addCoins, addXp, isPodium, rewardCoins, rewardXp]);

  return (
    <div id="race-results-modal" className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-2xl flex items-center justify-center p-6 text-white">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-xl w-full p-8 shadow-[0_0_60px_rgba(6,182,212,0.25)] text-center relative overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-20 h-20 bg-amber-500/10 border border-amber-500/40 rounded-3xl flex items-center justify-center mx-auto mb-4 text-amber-400">
          <Trophy className="w-10 h-10 animate-bounce" />
        </div>

        <h2 className="text-3xl font-black italic uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-500 font-mono">
          {playerPosition === 1 ? 'VICTORY - 1ST PLACE!' : `${playerPosition}ND PLACE FINISH`}
        </h2>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Race Completed</p>

        {/* Rewards Box */}
        <div className="my-6 grid grid-cols-2 gap-3 bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <div className="text-left">
              <div className="text-[10px] text-slate-400 font-mono uppercase">Earned Coins</div>
              <div className="text-lg font-black font-mono text-amber-400">+{rewardCoins}</div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 border-l border-slate-800">
            <Award className="w-5 h-5 text-cyan-400" />
            <div className="text-left">
              <div className="text-[10px] text-slate-400 font-mono uppercase">Earned XP</div>
              <div className="text-lg font-black font-mono text-cyan-400">+{rewardXp} XP</div>
            </div>
          </div>
        </div>

        {/* Lap History Breakdown */}
        <div className="space-y-2 mb-8 text-left bg-slate-950/50 rounded-2xl p-4 border border-slate-800">
          <div className="text-xs font-bold uppercase text-slate-400 mb-2 flex items-center justify-between">
            <span>Total Time: {formatRaceTime(totalRaceTime)}</span>
            <span>Best Lap: {formatRaceTime(bestLapTime || 0)}</span>
          </div>
          {lapHistory.map((lap) => (
            <div key={lap.lapNumber} className="flex justify-between text-xs font-mono text-slate-300">
              <span>LAP {lap.lapNumber}</span>
              <span className="font-bold text-cyan-400">{formatRaceTime(lap.lapTime)}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            id="restart-race-btn"
            onClick={() => {
              soundEngine.playUiClick();
              onRestart();
            }}
            className="flex-1 p-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            Play Again
          </button>
          <button
            id="results-home-btn"
            onClick={() => {
              soundEngine.playUiClick();
              onHome();
            }}
            className="flex-1 p-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-cyan-500/25"
          >
            <Home className="w-4 h-4" />
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
