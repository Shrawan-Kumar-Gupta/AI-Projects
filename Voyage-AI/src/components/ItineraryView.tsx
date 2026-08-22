import React, { useState } from 'react';
import {
  Clock,
  MapPin,
  Camera,
  Utensils,
  Footprints,
  Car,
  CheckCircle2,
  Circle,
  Sparkles,
  Users,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { TripPlan, DayItinerary, TripItem } from '../types';

interface ItineraryViewProps {
  tripPlan: TripPlan;
  onItemToggle: (dayNum: number, itemId: string) => void;
  onOptimizeRoute: () => void;
  onOpenMapLocation?: (lat: number, lng: number) => void;
}

export const ItineraryView: React.FC<ItineraryViewProps> = ({
  tripPlan,
  onItemToggle,
  onOptimizeRoute,
  onOpenMapLocation,
}) => {
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);
  const activeDay: DayItinerary = tripPlan.days[activeDayIndex] || tripPlan.days[0];

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'food':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'attraction':
        return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
      case 'hotel':
        return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
      case 'transport':
        return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getCrowdBadge = (crowd: 'Low' | 'Medium' | 'High') => {
    switch (crowd) {
      case 'Low':
        return <span className="px-2 py-0.5 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md font-medium">Low Crowd</span>;
      case 'Medium':
        return <span className="px-2 py-0.5 text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-md font-medium">Medium Crowd</span>;
      case 'High':
        return <span className="px-2 py-0.5 text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-md font-medium">High Crowd</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl -z-0 pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-400 bg-teal-500/10 px-2.5 py-0.5 rounded-full border border-teal-500/20">
                AI Hour-by-Hour Master Plan
              </span>
              {tripPlan.routeOptimized && (
                <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-emerald-400" /> TSP Route Optimized
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold text-white font-display">
              {tripPlan.title}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Intelligent travel sequence optimized for time, travel fare, and crowd minimization.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOptimizeRoute}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500/20 to-cyan-500/20 text-teal-300 border border-teal-500/40 rounded-xl text-xs font-bold hover:bg-teal-500/30 transition-all shadow-md active:scale-95"
            >
              <Zap className="w-4 h-4 text-teal-400" />
              <span>Optimize Route (TSP)</span>
            </button>
          </div>
        </div>

        {/* Day Selection Tabs */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 scrollbar-none">
          {tripPlan.days.map((day, idx) => (
            <button
              key={day.dayNumber}
              onClick={() => setActiveDayIndex(idx)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                activeDayIndex === idx
                  ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20 scale-105'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              <span>Day {day.dayNumber}</span>
              <span className="opacity-75">({day.date})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Day Summary Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2 font-display">
            <span>Day {activeDay.dayNumber}: {activeDay.title}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">{activeDay.summary}</p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-400" />
            <div>
              <div className="text-slate-400 text-[10px]">Day Schedule</div>
              <div className="font-semibold text-white">
                {activeDay.items[0]?.time} – {activeDay.items[activeDay.items.length - 1]?.endTime}
              </div>
            </div>
          </div>

          <div className="bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="text-slate-400 text-[10px]">Est. Day Spend</div>
              <div className="font-semibold text-emerald-400">
                {tripPlan.currency} {activeDay.totalCost}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hour-by-Hour Timeline List */}
      <div className="relative pl-4 sm:pl-6 space-y-6 before:absolute before:left-2 sm:before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-teal-500 before:via-cyan-500 before:to-slate-800">
        {activeDay.items.map((item, idx) => {
          const isCompleted = item.completed;
          return (
            <div key={item.id} className="relative pl-6 sm:pl-8 group">
              {/* Timeline Point Bullet */}
              <button
                onClick={() => onItemToggle(activeDay.dayNumber, item.id)}
                className={`absolute -left-3 sm:-left-3.5 top-2.5 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                  isCompleted
                    ? 'bg-emerald-500 text-slate-950 ring-4 ring-slate-900 scale-110'
                    : 'bg-slate-800 border-2 border-teal-400 text-teal-400 hover:bg-teal-500 hover:text-slate-950 ring-4 ring-slate-900'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Circle className="w-2.5 h-2.5 fill-current" />
                )}
              </button>

              {/* Main Stop Card */}
              <div
                className={`bg-slate-900 border rounded-2xl p-5 transition-all shadow-lg ${
                  isCompleted
                    ? 'border-emerald-500/30 opacity-75 bg-slate-900/60'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Header Row: Time & Category */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
                    <Clock className="w-4 h-4 text-teal-400" />
                    <span className="text-sm font-bold text-white">{item.time}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-400">Leave at {item.endTime}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-md border ${getCategoryBadgeClass(
                        item.category
                      )}`}
                    >
                      {item.category}
                    </span>
                    {getCrowdBadge(item.crowdLevel)}
                  </div>
                </div>

                {/* Main Content Layout */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Image */}
                  {item.image && (
                    <div className="md:col-span-1 rounded-xl overflow-hidden h-32 md:h-full relative border border-slate-800">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                      />
                      <div className="absolute top-2 right-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] text-amber-300 font-bold border border-amber-500/30">
                        ★ {item.rating}
                      </div>
                    </div>
                  )}

                  {/* Details Column */}
                  <div className={item.image ? 'md:col-span-3' : 'md:col-span-4'}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-bold text-white group-hover:text-teal-300 transition-colors">
                          {item.title}
                        </h4>
                        <button
                          onClick={() => onOpenMapLocation?.(item.lat, item.lng)}
                          className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1 mt-0.5"
                        >
                          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{item.locationName}</span>
                        </button>
                      </div>

                      {item.spend > 0 && (
                        <div className="text-right">
                          <span className="text-xs text-slate-400 block">Est. Cost</span>
                          <span className="text-sm font-bold text-emerald-400">
                            {tripPlan.currency} {item.spend}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 mt-2 line-clamp-2">
                      {item.description}
                    </p>

                    {/* Rich Metadata Section */}
                    <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      {/* Stay Duration & Transport */}
                      <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                          Recommended Visit
                        </span>
                        <div className="font-semibold text-slate-200 mt-0.5">
                          {item.recommendedStay}
                        </div>
                        {item.transportType !== 'None' && (
                          <div className="text-[11px] text-teal-400 mt-1 flex items-center gap-1">
                            {item.transportType === 'Walking' ? (
                              <Footprints className="w-3 h-3" />
                            ) : (
                              <Car className="w-3 h-3" />
                            )}
                            <span>
                              {item.transportType} ({item.travelTimeMin} min, {item.distanceKm} km
                              {item.fare > 0 ? ` • Fare: Rs. ${item.fare}` : ''})
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Best Photography Spot */}
                      <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                        <span className="text-[10px] text-amber-400 uppercase font-semibold flex items-center gap-1">
                          <Camera className="w-3 h-3" /> Best Photo Spot
                        </span>
                        <div className="font-semibold text-slate-200 mt-0.5 truncate">
                          {item.photoSpot}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Best Time: {item.bestTimeForPhoto}
                        </div>
                      </div>

                      {/* Recommended Food Spots */}
                      <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                        <span className="text-[10px] text-teal-400 uppercase font-semibold flex items-center gap-1">
                          <Utensils className="w-3 h-3" /> Nearby Specialties
                        </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.nearbyFoods.map((food, fIdx) => (
                            <span
                              key={fIdx}
                              className="px-1.5 py-0.5 bg-slate-800 text-slate-300 text-[10px] rounded"
                            >
                              {food}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
