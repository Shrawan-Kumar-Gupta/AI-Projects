import React, { useState } from 'react';
import { Luggage, CheckSquare, Square, Plus, Sparkles, CheckCircle2 } from 'lucide-react';
import { PackingCategory, TripPlan } from '../types';

interface PackingAssistantProps {
  tripPlan: TripPlan;
  onToggleItem: (catIdx: number, itemId: string) => void;
  onAddItem: (catIdx: number, itemName: string) => void;
}

export const PackingAssistant: React.FC<PackingAssistantProps> = ({
  tripPlan,
  onToggleItem,
  onAddItem,
}) => {
  const [newItemTexts, setNewItemTexts] = useState<Record<number, string>>({});

  const categories = tripPlan.packingList || [];

  let totalItems = 0;
  let checkedItems = 0;

  categories.forEach((cat) => {
    cat.items.forEach((item) => {
      totalItems++;
      if (item.checked) checkedItems++;
    });
  });

  const progressPercent = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

  const handleAdd = (catIdx: number, e: React.FormEvent) => {
    e.preventDefault();
    const text = newItemTexts[catIdx];
    if (!text || !text.trim()) return;

    onAddItem(catIdx, text.trim());
    setNewItemTexts({ ...newItemTexts, [catIdx]: '' });
  };

  return (
    <div className="space-y-6">
      {/* Overview Progress Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-teal-500/15 text-teal-300 border border-teal-500/30 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> AI Destination Weather Aware
            </span>
          </div>
          <h2 className="text-xl font-bold text-white font-display">
            Smart Packing Assistant for {tripPlan.destination}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Tailored for {tripPlan.travelStyle.join(', ')} travel style & seasonal forecast.
          </p>
        </div>

        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 min-w-[200px]">
          <div className="flex items-center justify-between text-xs font-bold mb-1">
            <span className="text-slate-400">Packed Progress</span>
            <span className="text-teal-400">{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-teal-500 h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block text-right">
            {checkedItems} of {totalItems} items packed
          </span>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat, catIdx) => (
          <div
            key={catIdx}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3"
          >
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Luggage className="w-4 h-4 text-teal-400" />
              <span>{cat.name}</span>
            </h3>

            <div className="space-y-2">
              {cat.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onToggleItem(catIdx, item.id)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                    item.checked
                      ? 'bg-slate-950/60 border-slate-800/60 text-slate-500 line-through'
                      : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-xs">
                    {item.checked ? (
                      <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-600 shrink-0" />
                    )}
                    <span>{item.name}</span>
                  </div>
                  {item.essential && !item.checked && (
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded">
                      Essential
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Add Custom Item Input */}
            <form onSubmit={(e) => handleAdd(catIdx, e)} className="flex items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="Add item..."
                value={newItemTexts[catIdx] || ''}
                onChange={(e) =>
                  setNewItemTexts({ ...newItemTexts, [catIdx]: e.target.value })
                }
                className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
              <button
                type="submit"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
};
