import React from 'react';
import { useGameStore } from '../../stores/useGameStore';
import { soundEngine } from '../../services/audio/soundEngine';
import { ArrowLeft, Award, CheckCircle, Sparkles } from 'lucide-react';

interface AchievementsModalProps {
  onBack: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ onBack }) => {
  const { achievements } = useGameStore();

  return (
    <div id="achievements-modal" className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col justify-between p-8 text-white overflow-hidden">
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
        <h2 className="text-xl font-black italic uppercase tracking-wider text-amber-400 font-mono">Achievements & Daily Rewards</h2>
        <div className="w-24" />
      </div>

      <div className="max-w-3xl mx-auto w-full my-auto grid grid-cols-2 gap-4">
        {achievements.map((ach) => (
          <div
            key={ach.id}
            className={`p-5 rounded-3xl border flex items-center gap-4 ${
              ach.unlocked
                ? 'bg-amber-500/10 border-amber-500/40'
                : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-amber-400 shrink-0">
              <Award className="w-6 h-6" />
            </div>

            <div className="flex-1">
              <div className="text-sm font-black text-white">{ach.title}</div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{ach.description}</p>

              <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-amber-400 font-bold">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> +{ach.rewardCoins} Coins
                </span>
                {ach.unlocked ? (
                  <span className="text-emerald-400 flex items-center gap-1 font-bold">
                    <CheckCircle className="w-3.5 h-3.5" /> UNLOCKED
                  </span>
                ) : (
                  <span className="text-slate-500">{ach.progress}/{ach.maxProgress}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
