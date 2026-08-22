/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface KeyboardProps {
  currentKey: string | null;
  pressedKey: string | null;
  layout: 'QWERTY' | 'AZERTY' | 'DVORAK';
  skin: string; // "default" | "matrix" | "cyberpunk" | "milkshake" | "solarized"
}

// Finger mapping for visualization coloring
const fingerColors: { [finger: string]: string } = {
  'left-pinky': 'bg-rose-500/10 border-rose-500/30 text-rose-300',
  'left-ring': 'bg-violet-500/10 border-violet-500/30 text-violet-300',
  'left-middle': 'bg-blue-500/10 border-blue-500/30 text-blue-300',
  'left-index': 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
  'space': 'bg-slate-500/10 border-slate-500/30 text-slate-300',
  'right-index': 'bg-teal-500/10 border-teal-500/30 text-teal-300',
  'right-middle': 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
  'right-ring': 'bg-purple-500/10 border-purple-500/30 text-purple-300',
  'right-pinky': 'bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-300',
};

// Skin-based colors override
const getSkinColors = (skin: string) => {
  switch (skin) {
    case 'matrix':
      return {
        active: 'bg-emerald-500 text-black border-emerald-400 font-bold shadow-[0_0_12px_rgba(16,185,129,0.6)]',
        pressed: 'bg-emerald-700 text-white border-emerald-300 scale-95',
        keyboardBg: 'bg-zinc-950 border-emerald-950/50',
        handActive: 'text-emerald-400 font-bold drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]',
      };
    case 'cyberpunk':
      return {
        active: 'bg-pink-500 text-black border-pink-400 font-bold shadow-[0_0_12px_rgba(236,72,153,0.6)]',
        pressed: 'bg-purple-600 text-white border-purple-400 scale-95',
        keyboardBg: 'bg-slate-950 border-purple-950/50',
        handActive: 'text-pink-400 font-bold drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]',
      };
    case 'milkshake':
      return {
        active: 'bg-rose-400 text-white border-rose-300 font-bold shadow-[0_0_12px_rgba(244,63,94,0.4)]',
        pressed: 'bg-rose-600 text-white border-rose-400 scale-95',
        keyboardBg: 'bg-zinc-900 border-zinc-800',
        handActive: 'text-rose-400 font-bold',
      };
    case 'solarized':
      return {
        active: 'bg-amber-600 text-white border-amber-400 font-bold shadow-[0_0_12px_rgba(217,119,6,0.5)]',
        pressed: 'bg-amber-800 text-white border-amber-500 scale-95',
        keyboardBg: 'bg-stone-900 border-amber-950/20',
        handActive: 'text-amber-500 font-bold',
      };
    default: // default slate UI
      return {
        active: 'bg-blue-500 text-white border-blue-400 font-bold shadow-[0_0_12px_rgba(59,130,246,0.6)]',
        pressed: 'bg-indigo-600 text-white border-indigo-400 scale-95',
        keyboardBg: 'bg-slate-900/60 border-slate-800/80 backdrop-blur-md',
        handActive: 'text-blue-400 font-bold',
      };
  }
};

const keyToFingerMap: { [key: string]: string } = {
  // Left Hand
  'q': 'left-pinky', 'a': 'left-pinky', 'z': 'left-pinky', '1': 'left-pinky', '`': 'left-pinky', 'caps': 'left-pinky', 'shift-l': 'left-pinky', 'tab': 'left-pinky',
  'w': 'left-ring', 's': 'left-ring', 'x': 'left-ring', '2': 'left-ring',
  'e': 'left-middle', 'd': 'left-middle', 'c': 'left-middle', '3': 'left-middle',
  'r': 'left-index', 'f': 'left-index', 'v': 'left-index', '4': 'left-index',
  't': 'left-index', 'g': 'left-index', 'b': 'left-index', '5': 'left-index',
  
  // Thumb / Space
  ' ': 'space',

  // Right Hand
  'y': 'right-index', 'h': 'right-index', 'n': 'right-index', '6': 'right-index',
  'u': 'right-index', 'j': 'right-index', 'm': 'right-index', '7': 'right-index',
  'i': 'right-middle', 'k': 'right-middle', ',': 'right-middle', '8': 'right-middle',
  'o': 'right-ring', 'l': 'right-ring', '.': 'right-ring', '9': 'right-ring',
  'p': 'right-pinky', ';': 'right-pinky', '/': 'right-pinky', '0': 'right-pinky', '-': 'right-pinky', '=': 'right-pinky', '\'': 'right-pinky', 'enter': 'right-pinky', 'backspace': 'right-pinky', 'shift-r': 'right-pinky',
};

// Keyboard Layout Rows definition
const qwertyRows = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'backspace'],
  ['tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', '\'', 'enter'],
  ['shift-l', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'shift-r'],
  ['space']
];

const azertyRows = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ')', '=', 'backspace'],
  ['tab', 'a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '^', '$', '*'],
  ['caps', 'q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', '%', 'enter'],
  ['shift-l', 'w', 'x', 'c', 'v', 'b', 'n', ',', ';', ':', '!', 'shift-r'],
  ['space']
];

const dvorakRows = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '[', ']', 'backspace'],
  ['tab', '\'', ',', '.', 'p', 'y', 'f', 'g', 'c', 'r', 'l', '/', '=', '\\'],
  ['caps', 'a', 'o', 'e', 'u', 'i', 'd', 'h', 't', 'n', 's', '-', 'enter'],
  ['shift-l', ';', 'q', 'j', 'k', 'x', 'b', 'm', 'w', 'v', 'z', 'shift-r'],
  ['space']
];

export default function Keyboard({ currentKey, pressedKey, layout, skin }: KeyboardProps) {
  const currentKeyLower = currentKey ? currentKey.toLowerCase() : null;
  const pressedKeyLower = pressedKey ? pressedKey.toLowerCase() : null;

  const rows = layout === 'AZERTY' ? azertyRows : layout === 'DVORAK' ? dvorakRows : qwertyRows;
  const skinColors = getSkinColors(skin);

  // Map symbols to simple key representation for highlight matching
  const matchKey = (key: string) => {
    if (!currentKeyLower) return false;
    if (key === 'space' && currentKeyLower === ' ') return true;
    if (key === 'shift-l' && currentKey === currentKey.toUpperCase() && currentKey !== ' ' && isNaN(Number(currentKey))) {
      // Show Shift highlight for capitals
      return true;
    }
    return key === currentKeyLower;
  };

  const isPressed = (key: string) => {
    if (!pressedKeyLower) return false;
    if (key === 'space' && pressedKeyLower === ' ') return true;
    return key === pressedKeyLower;
  };

  // Get active finger
  const activeFinger = currentKeyLower ? (keyToFingerMap[currentKeyLower] || 'none') : 'none';

  return (
    <div className={`p-4 md:p-6 rounded-2xl border ${skinColors.keyboardBg} transition-all duration-300 shadow-xl`} id="typing-keyboard">
      {/* Visual Rows */}
      <div className="flex flex-col gap-1.5 max-w-4xl mx-auto">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1.5 w-full">
            {row.map((key) => {
              const active = matchKey(key);
              const pressed = isPressed(key);
              const finger = keyToFingerMap[key] || '';
              const fingerClass = activeFinger === finger ? fingerColors[finger] : 'text-slate-400 border-slate-800/40 bg-slate-900/10';

              // Key Width Helpers
              let widthClass = 'w-10 h-10 md:w-12 md:h-12 text-sm';
              if (key === 'backspace') widthClass = 'w-20 md:w-24 h-10 md:h-12 text-xs';
              if (key === 'tab') widthClass = 'w-14 md:w-16 h-10 md:h-12 text-xs';
              if (key === 'caps') widthClass = 'w-16 md:w-20 h-10 md:h-12 text-xs';
              if (key === 'enter') widthClass = 'w-20 md:w-24 h-10 md:h-12 text-xs';
              if (key === 'shift-l') widthClass = 'w-20 md:w-24 h-10 md:h-12 text-xs';
              if (key === 'shift-r') widthClass = 'w-16 md:w-20 h-10 md:h-12 text-xs';
              if (key === 'space') widthClass = 'w-72 md:w-96 h-10 md:h-12';

              return (
                <div
                  key={key}
                  className={`
                    flex items-center justify-center rounded-lg border transition-all duration-100 font-mono capitalize select-none cursor-default
                    ${widthClass}
                    ${active ? skinColors.active : pressed ? skinColors.pressed : fingerClass}
                  `}
                >
                  {key === 'space' ? '' : key}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Hand & Finger Guide Visualization */}
      <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-slate-800/50 pt-4 max-w-2xl mx-auto">
        <div className="text-xs text-slate-400 flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block"></span> Pinky
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-400 inline-block"></span> Ring
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block"></span> Middle
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span> Index
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span> Thumb
          </span>
        </div>

        {/* Hand diagram */}
        <div className="flex gap-12 text-sm select-none">
          {/* Left Hand */}
          <div className="flex flex-col items-center">
            <div className="flex gap-2">
              <span className={`transition-all duration-200 ${activeFinger === 'left-pinky' ? skinColors.handActive : 'text-slate-600'}`}>Pinky</span>
              <span className={`transition-all duration-200 ${activeFinger === 'left-ring' ? skinColors.handActive : 'text-slate-600'}`}>Ring</span>
              <span className={`transition-all duration-200 ${activeFinger === 'left-middle' ? skinColors.handActive : 'text-slate-600'}`}>Middle</span>
              <span className={`transition-all duration-200 ${activeFinger === 'left-index' ? skinColors.handActive : 'text-slate-600'}`}>Index</span>
              <span className={`transition-all duration-200 ${activeFinger === 'space' ? skinColors.handActive : 'text-slate-600'}`}>Thumb</span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono mt-1 font-bold">LEFT HAND</div>
          </div>

          {/* Right Hand */}
          <div className="flex flex-col items-center">
            <div className="flex gap-2">
              <span className={`transition-all duration-200 ${activeFinger === 'space' ? skinColors.handActive : 'text-slate-600'}`}>Thumb</span>
              <span className={`transition-all duration-200 ${activeFinger === 'right-index' ? skinColors.handActive : 'text-slate-600'}`}>Index</span>
              <span className={`transition-all duration-200 ${activeFinger === 'right-middle' ? skinColors.handActive : 'text-slate-600'}`}>Middle</span>
              <span className={`transition-all duration-200 ${activeFinger === 'right-ring' ? skinColors.handActive : 'text-slate-600'}`}>Ring</span>
              <span className={`transition-all duration-200 ${activeFinger === 'right-pinky' ? skinColors.handActive : 'text-slate-600'}`}>Pinky</span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono mt-1 font-bold">RIGHT HAND</div>
          </div>
        </div>
      </div>
    </div>
  );
}
