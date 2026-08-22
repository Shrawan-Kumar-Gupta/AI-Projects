/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CosmeticItem } from '../types';
import { Coins, Check, Sparkles, Key, Volume2, AlertCircle } from 'lucide-react';
import { playSuccessSound, playErrorSound } from '../sound';

interface ShopViewProps {
  coins: number;
  purchasedIds: string[];
  settings: any;
  onPurchase: (item: CosmeticItem) => void;
  onEquip: (type: 'keyboard' | 'cursor' | 'sound', value: string) => void;
  itemsList: CosmeticItem[];
  theme?: string;
}

export default function ShopView({
  coins,
  purchasedIds,
  settings,
  onPurchase,
  onEquip,
  itemsList,
  theme = 'dark',
}: ShopViewProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isLight = theme === 'light';
  const isOled = theme === 'oled';

  const cardBg = isLight 
    ? 'bg-white border border-slate-200 shadow-sm text-slate-900' 
    : isOled 
    ? 'bg-zinc-950 border border-zinc-900 text-slate-100' 
    : 'bg-slate-900/40 border border-slate-800/80 text-slate-100';

  const innerCardBg = isLight ? 'bg-slate-50 border border-slate-200/60' : 'bg-slate-950/60 border border-slate-900';

  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-100';
  const textSecondary = isLight ? 'text-slate-500' : 'text-slate-400';
  
  const handleItemAction = (item: CosmeticItem) => {
    setErrorMessage(null);
    const isPurchased = purchasedIds.includes(item.id);

    if (isPurchased) {
      // Equip it
      onEquip(item.type, item.value);
      playSuccessSound(settings.soundVolume);
    } else {
      // Try to buy
      if (coins >= item.price) {
        onPurchase(item);
        playSuccessSound(settings.soundVolume);
      } else {
        playErrorSound(settings.soundVolume);
        setErrorMessage(`Insufficient balance! You need ${item.price - coins} more coins to purchase "${item.name}".`);
      }
    }
  };

  const isEquipped = (item: CosmeticItem) => {
    if (item.type === 'keyboard') return settings.activeKeyboardSkin === item.value;
    if (item.type === 'sound') return settings.activeSound === item.value;
    if (item.type === 'cursor') return settings.activeCursorStyle === item.value;
    return false;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in" id="gamified-shop-view">
      
      {/* Insufficient Coins Notification Banner */}
      {errorMessage && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 animate-fade-in ${
          isLight ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-rose-950/20 border-rose-900/50 text-rose-300'
        }`}>
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
          <div className="text-xs font-semibold leading-relaxed flex-1">{errorMessage}</div>
          <button 
            onClick={() => setErrorMessage(null)} 
            className="text-xs opacity-60 hover:opacity-100 font-mono font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Shop welcome card with live balance */}
      <div className={`p-6 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm ${
        isLight ? 'bg-white border-slate-200' : isOled ? 'bg-zinc-950 border-zinc-900' : 'bg-slate-900/40 border-slate-800'
      }`}>
        <div className="max-w-xl text-left">
          <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full inline-block mb-2 border ${
            isLight ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-amber-955/40 border-amber-800/40 text-amber-400'
          }`}>Rewards Exchange Shop</span>
          <h1 className={`text-lg md:text-xl font-bold ${textPrimary}`}>Unlock Premium Cosmetics</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Gain Typing Coins by taking drills, lessons, and simulated racing matches. Spend them here to unlock themes, typewriter sounds, and customized caret cursors to customize your workspace typing experience!
          </p>
        </div>
        <div className={`flex items-center gap-3 border px-5 py-3 rounded-xl shrink-0 ${
          isLight ? 'bg-amber-50 border-amber-100' : 'bg-amber-950/10 border-amber-900/40'
        }`}>
          <Coins className="w-6 h-6 text-amber-500" />
          <div className="text-left">
            <div className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">Wallet Balance</div>
            <div className="text-xl font-extrabold text-amber-700 dark:text-amber-300 font-mono leading-none mt-1">{coins} <span className="text-xs font-normal text-amber-600 dark:text-amber-500">Coins</span></div>
          </div>
        </div>
      </div>

      {/* Grid splits of cosmetics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Keyboard Skins section */}
        <div className="space-y-4 md:col-span-2">
          <span className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 border-b pb-2 ${
            isLight ? 'border-slate-100 text-slate-600' : 'border-slate-800 text-slate-400'
          }`}>
            <Key className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Keyboard Skins & Color Schemes
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {itemsList.filter(i => i.type === 'keyboard').map((item) => {
              const bought = purchasedIds.includes(item.id);
              const equipped = isEquipped(item);

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-all ${
                    equipped
                      ? isLight
                        ? 'bg-blue-50/20 border-blue-600/50 shadow-sm'
                        : 'bg-slate-950 border-blue-600/50 shadow-sm'
                      : cardBg
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-xs font-bold ${textPrimary}`}>{item.name}</span>
                    {item.previewColor && (
                      <span
                        style={{ backgroundColor: item.previewColor }}
                        className="w-3.5 h-3.5 rounded-full ring-1 ring-slate-200 dark:ring-slate-850 inline-block shadow-sm"
                      ></span>
                    )}
                  </div>
                  
                  <p className="text-[10px] text-slate-500 font-mono capitalize">
                    Theme Skin • {item.value} layout
                  </p>

                  <div className={`flex items-center justify-between mt-4 pt-3 border-t ${
                    isLight ? 'border-slate-100' : 'border-slate-800/40'
                  }`}>
                    {!bought ? (
                      <span className="flex items-center gap-1 text-xs font-mono text-amber-600 dark:text-amber-400 font-bold">
                        <Coins className="w-3.5 h-3.5" /> {item.price}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-slate-400">Unlocked</span>
                    )}

                    <button
                      onClick={() => handleItemAction(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                        equipped
                          ? 'bg-blue-600 text-white font-extrabold cursor-default'
                          : bought
                          ? isLight 
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          : 'bg-amber-500 hover:bg-amber-400 text-black'
                      }`}
                    >
                      {equipped ? (
                        <span className="flex items-center gap-0.5"><Check className="w-3 h-3 stroke-3" /> Equipped</span>
                      ) : bought ? (
                        'Equip'
                      ) : (
                        'Unlock'
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cursors and sound effects column */}
        <div className="space-y-6">
          
          {/* Sounds */}
          <div className="space-y-4">
            <span className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 border-b pb-2 ${
              isLight ? 'border-slate-100 text-slate-600' : 'border-slate-800 text-slate-400'
            }`}>
              <Volume2 className="w-4 h-4 text-purple-600 dark:text-purple-400" /> Audio Keypress Sounds
            </span>

            <div className="space-y-3">
              {itemsList.filter(i => i.type === 'sound').map((item) => {
                const bought = purchasedIds.includes(item.id);
                const equipped = isEquipped(item);

                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                      equipped
                        ? isLight 
                          ? 'bg-purple-50/20 border-purple-500/50' 
                          : 'bg-slate-950 border-purple-500/50'
                        : cardBg
                    }`}
                  >
                    <div>
                      <div className={`text-xs font-bold ${textPrimary}`}>{item.name}</div>
                      <span className="text-[9px] text-slate-500 font-mono capitalize">Audio click skin</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {!bought && (
                        <span className="text-xs font-mono text-amber-600 dark:text-amber-400 font-bold flex items-center gap-0.5">
                          <Coins className="w-3 h-3" /> {item.price}
                        </span>
                      )}

                      <button
                        onClick={() => handleItemAction(item)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                          equipped
                            ? 'bg-purple-600 text-white font-extrabold cursor-default'
                            : bought
                            ? isLight 
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            : 'bg-amber-500 hover:bg-amber-400 text-black'
                        }`}
                      >
                        {equipped ? 'Active' : bought ? 'Equip' : 'Buy'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cursors */}
          <div className="space-y-4">
            <span className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 border-b pb-2 ${
              isLight ? 'border-slate-100 text-slate-600' : 'border-slate-800 text-slate-400'
            }`}>
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Caret Styles
            </span>

            <div className="space-y-3">
              {itemsList.filter(i => i.type === 'cursor').map((item) => {
                const bought = purchasedIds.includes(item.id);
                const equipped = isEquipped(item);

                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                      equipped
                        ? isLight 
                          ? 'bg-blue-50/20 border-blue-500/50' 
                          : 'bg-slate-950 border-blue-500/50'
                        : cardBg
                    }`}
                  >
                    <div>
                      <div className={`text-xs font-bold ${textPrimary}`}>{item.name}</div>
                      <span className="text-[9px] text-slate-500 font-mono capitalize">Caret cursor skin</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {!bought && (
                        <span className="text-xs font-mono text-amber-600 dark:text-amber-400 font-bold flex items-center gap-0.5">
                          <Coins className="w-3 h-3" /> {item.price}
                        </span>
                      )}

                      <button
                        onClick={() => handleItemAction(item)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                          equipped
                            ? 'bg-blue-600 text-white font-extrabold cursor-default'
                            : bought
                            ? isLight 
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            : 'bg-amber-500 hover:bg-amber-400 text-black'
                        }`}
                      >
                        {equipped ? 'Active' : bought ? 'Equip' : 'Buy'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
