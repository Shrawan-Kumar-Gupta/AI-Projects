import React, { useState } from 'react';
import { BookOpen, Mic, Image, Plus, MapPin, Smile, Volume2, Trash2 } from 'lucide-react';
import { JournalEntry } from '../types';

interface JournalMemoriesProps {
  entries: JournalEntry[];
  onAddEntry: (entry: Omit<JournalEntry, 'id'>) => void;
  onDeleteEntry: (id: string) => void;
}

export const JournalMemories: React.FC<JournalMemoriesProps> = ({
  entries,
  onAddEntry,
  onDeleteEntry,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [location, setLocation] = useState('Kathmandu, Nepal');
  const [mood, setMood] = useState<JournalEntry['mood']>('😊 Peaceful');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    onAddEntry({
      date: new Date().toISOString().split('T')[0],
      title,
      content,
      location,
      mood,
      photos: ['https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=600&q=80'],
      audioNote: true,
    });

    setTitle('');
    setContent('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Create New Memory Log */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
            <BookOpen className="w-5 h-5 text-teal-400" />
            <span>Record Today's Travel Diary</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Entry Title
              </label>
              <input
                type="text"
                placeholder="e.g. Sunset at Boudhanath Stupa"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Location & Mood
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value as any)}
                  className="px-2.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                >
                  <option value="🤩 Overjoyed">🤩 Overjoyed</option>
                  <option value="😊 Peaceful">😊 Peaceful</option>
                  <option value="🏃 Energetic">🏃 Energetic</option>
                  <option value="😌 Relaxed">😌 Relaxed</option>
                  <option value="😴 Tired">😴 Tired</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Diary Notes
              </label>
              <textarea
                rows={4}
                placeholder="Write about the sights, sounds, local flavors, and memorable encounters..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-bold bg-teal-500 text-slate-950 rounded-xl hover:bg-teal-400 transition-all shadow-md shadow-teal-500/20"
            >
              Save Memory
            </button>
          </form>
        </div>

        {/* Right Column: Display Memory Stream */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Travel Memory Journal ({entries.length})
          </h3>

          <div className="space-y-4">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <div>
                    <h4 className="text-base font-bold text-white">{entry.title}</h4>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-teal-400" />
                        {entry.location}
                      </span>
                      <span>•</span>
                      <span>{entry.date}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-medium">
                      {entry.mood}
                    </span>
                    <button
                      onClick={() => onDeleteEntry(entry.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{entry.content}</p>

                {/* Voice Note Simulation & Photos */}
                {entry.audioNote && (
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-teal-300 font-semibold">
                      <Volume2 className="w-4 h-4 text-teal-400 animate-pulse" />
                      <span>Audio Memo Recorded (0:45)</span>
                    </div>
                    <button
                      onClick={() => alert('Playing recorded voice memory audio...')}
                      className="px-2.5 py-1 text-[11px] bg-teal-500 text-slate-950 rounded-lg font-bold"
                    >
                      Play
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
