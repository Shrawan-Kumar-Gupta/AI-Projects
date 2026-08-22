import React from 'react';
import { useGameStore } from '../../stores/useGameStore';
import { MAPS_DATA } from '../../constants/maps';
import { MapEnvironment } from '../../types/game';
import { soundEngine } from '../../services/audio/soundEngine';
import { ArrowLeft, Check, Lock, MapPin } from 'lucide-react';

interface MapSelectModalProps {
  onBack: () => void;
  onConfirmMap: (mapId: MapEnvironment) => void;
}

export const MapSelectModal: React.FC<MapSelectModalProps> = ({ onBack, onConfirmMap }) => {
  const { activeMapId } = useGameStore();

  const handleSelect = (mapId: MapEnvironment) => {
    soundEngine.playUiClick();
    onConfirmMap(mapId);
  };

  return (
    <div id="map-select-modal" className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col justify-between p-8 text-white overflow-hidden">
      {/* Top Bar */}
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
        <h2 className="text-xl font-black italic uppercase tracking-wider text-cyan-400 font-mono">Select Race Environment</h2>
        <div className="w-24" />
      </div>

      {/* Map Cards Grid */}
      <div className="grid grid-cols-5 gap-4 my-auto">
        {Object.values(MAPS_DATA).map((map) => {
          const selected = activeMapId === map.id;
          return (
            <button
              key={map.id}
              onClick={() => handleSelect(map.id)}
              className={`p-5 rounded-3xl border text-left flex flex-col justify-between transition-all cursor-pointer h-80 relative overflow-hidden ${
                selected
                  ? 'bg-gradient-to-b from-cyan-950/80 to-slate-900 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.3)] scale-105'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Map Color Banner */}
              <div
                className="w-full h-24 rounded-2xl mb-4 p-3 flex items-start justify-between"
                style={{ backgroundColor: map.thumbnailColor }}
              >
                <MapPin className="w-5 h-5 text-slate-950" />
                {selected && (
                  <div className="w-6 h-6 rounded-full bg-slate-950 text-cyan-400 flex items-center justify-center">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{map.subtitle}</div>
                <div className="text-lg font-black text-white leading-snug mt-1">{map.name}</div>
                <p className="text-[11px] text-slate-400 mt-2 line-clamp-2 leading-relaxed">{map.description}</p>
              </div>

              <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-[11px] font-mono text-slate-300">
                <span>{map.trackLengthMeters}m</span>
                <span className="capitalize">{map.weatherDefault}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
