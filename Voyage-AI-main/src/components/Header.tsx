import React from 'react';
import {
  Compass,
  MapPin,
  Calendar,
  Wallet,
  CloudSun,
  Sparkles,
  ShieldAlert,
  User,
  PlusCircle,
  Share2,
  BarChart3,
  Luggage,
  BookOpen,
} from 'lucide-react';
import { TripPlan, UserProfile } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentTrip: TripPlan;
  userProfile: UserProfile;
  onNewTripClick: () => void;
  onShareClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currentTrip,
  userProfile,
  onNewTripClick,
  onShareClick,
}) => {
  const navItems = [
    { id: 'itinerary', label: 'Itinerary Timeline', icon: Calendar },
    { id: 'map', label: 'Interactive Live Map', icon: MapPin },
    { id: 'budget', label: 'Budget & Expenses', icon: Wallet },
    { id: 'weather', label: 'Weather Intelligence', icon: CloudSun },
    { id: 'recommendations', label: 'AI Recommendations', icon: Sparkles },
    { id: 'packing', label: 'Packing Assistant', icon: Luggage },
    { id: 'journal', label: 'Travel Journal', icon: BookOpen },
    { id: 'emergency', label: 'Emergency & Safety', icon: ShieldAlert },
    { id: 'admin', label: 'Analytics & Admin', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      {/* Top Banner Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 via-cyan-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20 text-slate-950 font-extrabold text-xl">
            <Compass className="w-6 h-6 animate-spin-slow text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-teal-300 via-cyan-200 to-white bg-clip-text text-transparent font-display">
                VoyageAI
              </h1>
              <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30 rounded-full">
                AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Intelligent Travel Planner & Real-Time Navigator
            </p>
          </div>
        </div>

        {/* Current Active Trip Pill Badge */}
        <div className="hidden lg:flex items-center gap-3 bg-slate-800/80 border border-slate-700/60 rounded-full px-4 py-1.5 text-xs text-slate-300 shadow-inner">
          <div className="flex items-center gap-1.5 text-teal-400 font-medium">
            <MapPin className="w-3.5 h-3.5" />
            <span className="font-semibold text-white">{currentTrip.destination}</span>
          </div>
          <span className="text-slate-600">•</span>
          <div className="text-slate-300">
            {currentTrip.startDate} – {currentTrip.endDate} ({currentTrip.totalDays} Days)
          </div>
          <span className="text-slate-600">•</span>
          <div className="text-emerald-400 font-medium">
            Budget: {currentTrip.currency} {currentTrip.totalBudget}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onNewTripClick}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-500 text-slate-950 hover:bg-teal-400 transition-all shadow-md shadow-teal-500/20 active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Trip</span>
          </button>

          <button
            onClick={onShareClick}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">Export / Sync</span>
          </button>

          {/* User Profile Button */}
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-lg border transition-all ${
              activeTab === 'profile'
                ? 'bg-teal-500/20 border-teal-500/50 text-teal-200'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-5 h-5 rounded-full object-cover border border-teal-400"
            />
            <span className="hidden md:inline font-medium">{userProfile.name}</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-bar */}
      <div className="bg-slate-950/80 border-t border-slate-800/60 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-teal-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
