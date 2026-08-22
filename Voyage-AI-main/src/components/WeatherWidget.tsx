import React from 'react';
import {
  Sun,
  CloudSun,
  CloudRain,
  Umbrella,
  Wind,
  Eye,
  Sunset,
  Sparkles,
  AlertCircle,
  Thermometer,
} from 'lucide-react';
import { DayWeather } from '../types';

interface WeatherWidgetProps {
  destination: string;
  weather: DayWeather;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ destination, weather }) => {
  return (
    <div className="space-y-6">
      {/* Main Weather Intelligence Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-full">
                Weather Intelligence
              </span>
              <span className="text-xs text-slate-400">{destination}</span>
            </div>
            <div className="text-4xl sm:text-5xl font-extrabold text-white mt-2 flex items-center gap-3 font-display">
              <span>{weather.tempC}°C</span>
              <span className="text-xl sm:text-2xl font-medium text-slate-300">
                {weather.condition}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-2 max-w-md">
              Real-time atmospheric monitoring & Golden Hour prediction for travel activities.
            </p>
          </div>

          {/* AI Weather Advice Highlight Box */}
          <div className="bg-slate-950/90 border border-teal-500/30 p-4 rounded-2xl max-w-xs shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-400 mb-1">
              <Sparkles className="w-4 h-4" />
              <span>AI Itinerary Advice</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{weather.advice}</p>
          </div>
        </div>

        {/* 4 Core Weather Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800/80 text-xs">
          {/* Rain Probability */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400">
              <CloudRain className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Rain Chance
              </span>
              <span className="text-base font-bold text-white">{weather.rainProbability}%</span>
            </div>
          </div>

          {/* UV Index */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                UV Index
              </span>
              <span className="text-base font-bold text-white">Index {weather.uvIndex}</span>
            </div>
          </div>

          {/* Golden Hour */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-400">
              <Sunset className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Golden Hour
              </span>
              <span className="text-xs font-bold text-white">{weather.goldenHour}</span>
            </div>
          </div>

          {/* Air Quality */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Air Quality
              </span>
              <span className="text-xs font-bold text-emerald-300">{weather.airQuality}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
