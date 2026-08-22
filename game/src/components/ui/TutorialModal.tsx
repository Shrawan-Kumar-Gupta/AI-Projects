import React from 'react';
import { GESTURE_INFO_LIST } from '../../constants/gestures';
import { soundEngine } from '../../services/audio/soundEngine';
import { ArrowLeft, Hand, Keyboard } from 'lucide-react';

interface TutorialModalProps {
  onBack: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ onBack }) => {
  return (
    <div id="tutorial-modal" className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col justify-between p-8 text-white overflow-hidden">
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
        <h2 className="text-xl font-black italic uppercase tracking-wider text-cyan-400 font-mono">Interactive Gesture Guide</h2>
        <div className="w-24" />
      </div>

      <div className="max-w-4xl mx-auto w-full grid grid-cols-3 gap-4 my-auto overflow-y-auto max-h-[70vh] p-2">
        {Object.values(GESTURE_INFO_LIST).map((info) => (
          <div key={info.type} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-white">{info.name}</span>
                <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-full">
                  {info.type}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{info.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-semibold flex items-center gap-1">
                <Hand className="w-3.5 h-3.5 text-cyan-400" /> Gesture
              </span>
              <span className="text-slate-300 font-mono flex items-center gap-1">
                <Keyboard className="w-3.5 h-3.5 text-amber-400" /> {info.keyboardShortcut}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
