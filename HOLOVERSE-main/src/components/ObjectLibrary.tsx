import React from 'react';
import { Search, Compass, ShieldAlert, Sparkles, Star, Award, RotateCcw, Clock } from 'lucide-react';
import { HolographicObject, SystemAchievement } from '../types';
import { HOLOGRAPHIC_OBJECTS } from '../data/objects';

interface ObjectLibraryProps {
  selectedObjectId: string;
  onSelectObject: (id: string) => void;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
  activeCategory: string;
  onChangeCategory: (c: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  achievements: SystemAchievement[];
}

export default function ObjectLibrary({
  selectedObjectId,
  onSelectObject,
  searchQuery,
  onChangeSearchQuery,
  activeCategory,
  onChangeCategory,
  favorites,
  onToggleFavorite,
  achievements,
}: ObjectLibraryProps) {
  
  // Categories configurations
  const categories = [
    { id: 'all', name: 'ALL SCHEMATICS' },
    { id: 'astrophysics', name: 'ASTROPHYSICS' },
    { id: 'biology', name: 'BIOLOGY' },
    { id: 'geology', name: 'GEOLOGY' },
  ];

  // Filter objects based on search and category selections
  const filteredObjects = HOLOGRAPHIC_OBJECTS.filter((obj) => {
    const matchesSearch = obj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          obj.tagline.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || obj.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col h-full bg-slate-950/85 border border-cyan-500/30 rounded-xl p-4 backdrop-blur-md shadow-2xl shadow-cyan-500/10">
      
      {/* Title block */}
      <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-3 mb-3">
        <Compass className="w-5 h-5 text-cyan-400" />
        <div>
          <h3 className="font-mono text-xs font-bold text-cyan-200 uppercase tracking-wider">
            Schematics Database
          </h3>
          <span className="text-[10px] text-cyan-500/80 font-mono">
            HOLOGRAPHIC TARGET LIBRARY
          </span>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-cyan-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onChangeSearchQuery(e.target.value)}
          placeholder="SEARCH TELEMETRY DATA..."
          className="w-full bg-slate-900/80 border border-cyan-500/20 rounded pl-8 pr-3 py-2 text-[10px] text-cyan-200 placeholder-slate-500 font-mono tracking-wide focus:outline-none focus:border-cyan-400 focus:bg-slate-900/100"
        />
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-3 border-b border-cyan-500/10 pb-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onChangeCategory(cat.id)}
            className={`px-2 py-1 rounded text-[8px] font-mono font-black tracking-widest border transition-all ${
              activeCategory === cat.id
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900/40 border-cyan-500/5 text-slate-500 hover:text-cyan-400 hover:border-cyan-500/20'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Schematics List */}
      <div className="flex-1 overflow-y-auto space-y-2 mb-4 pr-1 scrollbar-thin scrollbar-thumb-cyan-500/20 scrollbar-track-transparent max-h-[170px] md:max-h-[220px]">
        {filteredObjects.length > 0 ? (
          filteredObjects.map((obj, index) => {
            const isSelected = selectedObjectId === obj.id;
            const isFav = favorites.includes(obj.id);

            return (
              <div
                key={`${obj.id}-${index}`}
                onClick={() => onSelectObject(obj.id)}
                className={`relative flex items-center justify-between p-2.5 rounded border transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/15 border-cyan-400/80 shadow shadow-cyan-500/20'
                    : 'bg-slate-900/50 border-cyan-500/10 hover:bg-cyan-500/5 hover:border-cyan-500/30'
                }`}
              >
                {/* Visual marker bar */}
                {isSelected && (
                  <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-cyan-400 rounded-l" />
                )}

                <div className="flex-1 pl-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-tight">
                      {obj.name}
                    </span>
                    <span className="text-[7px] bg-cyan-500/10 border border-cyan-500/20 px-1 py-0.2 rounded text-cyan-400 uppercase font-bold tracking-widest font-mono">
                      {obj.category}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400/80 font-sans line-clamp-1 mt-0.5">
                    {obj.tagline}
                  </p>
                </div>

                {/* Bookmark trigger */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(obj.id);
                  }}
                  className="p-1 rounded hover:bg-cyan-500/10 text-cyan-500 transition-colors"
                >
                  <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-cyan-400 text-cyan-400' : 'text-slate-600'}`} />
                </button>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center border border-dashed border-cyan-500/10 rounded">
            <ShieldAlert className="w-5 h-5 text-slate-700 mx-auto mb-1 animate-pulse" />
            <span className="font-mono text-[9px] text-slate-500 block uppercase">
              NO MATCHING SCHEMATICS FOUND
            </span>
          </div>
        )}
      </div>

      {/* Systems Accomplishments */}
      <div className="border-t border-cyan-500/20 pt-3">
        <div className="flex items-center gap-1.5 mb-2.5">
          <Award className="w-4 h-4 text-purple-400" />
          <span className="font-mono text-[9px] font-bold text-purple-300 uppercase tracking-widest">
            Diagnostic Achievements
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 max-h-[110px] overflow-y-auto pr-1 scrollbar-thin">
          {achievements.map((ach, index) => (
            <div
              key={`${ach.id}-${index}`}
              className={`p-1.5 rounded border flex items-center gap-2 transition-all duration-300 ${
                ach.unlocked
                  ? 'bg-purple-950/20 border-purple-500/30 text-purple-300'
                  : 'bg-slate-900/40 border-slate-900 text-slate-600'
              }`}
            >
              <div className={`p-1 rounded-full ${ach.unlocked ? 'bg-purple-500/10' : 'bg-slate-800'}`}>
                <Clock className="w-3 h-3 text-current" />
              </div>
              <div className="leading-tight overflow-hidden">
                <p className="font-mono text-[8px] font-black uppercase tracking-tight truncate">
                  {ach.title}
                </p>
                <p className="text-[7px] text-slate-500 truncate leading-none">
                  {ach.unlocked ? 'UNLOCKED' : 'LOCKED'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
