import React from 'react';
import { useGameStore } from '../../stores/useGameStore';
import { soundEngine } from '../../services/audio/soundEngine';
import { formatRaceTime } from '../../utils/formatters';
import { ArrowLeft, Trophy } from 'lucide-react';

interface LeaderboardModalProps {
  onBack: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ onBack }) => {
  const { leaderboard } = useGameStore();

  return (
    <div id="leaderboard-modal" className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col justify-between p-8 text-white overflow-hidden">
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
        <h2 className="text-xl font-black italic uppercase tracking-wider text-amber-400 font-mono">Global Leaderboards</h2>
        <div className="w-24" />
      </div>

      <div className="max-w-3xl mx-auto w-full my-auto bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-md">
        <div className="space-y-3">
          {leaderboard.map((entry, index) => (
            <div
              key={entry.id}
              className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between font-mono"
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-black">
                  #{index + 1}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{entry.playerName}</div>
                  <div className="text-[10px] text-slate-400">{entry.carName}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-black text-emerald-400">{formatRaceTime(entry.bestLapTime)}</div>
                <div className="text-[10px] text-slate-400">{entry.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
