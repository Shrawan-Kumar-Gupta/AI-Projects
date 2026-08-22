/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { RaceRacer, TypingSession } from '../types';
import { DEFAULT_QUOTES } from '../lessons';
import { playTickSound, playVictorySound, playDefeatSound } from '../sound';
import TypingEngine from './TypingEngine';
import { Trophy, Users, RefreshCw, Car, Play } from 'lucide-react';

interface MultiplayerViewProps {
  settings: any;
  onFinishedRace: (session: TypingSession, coinsGained: number) => void;
  theme?: string;
}

export default function MultiplayerView({ 
  settings, 
  onFinishedRace,
  theme = 'dark',
}: MultiplayerViewProps) {
  const [raceState, setRaceState] = useState<'lobby' | 'countdown' | 'racing' | 'results'>('lobby');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'sonic'>('medium');
  const [countdown, setCountdown] = useState(3);
  
  const [activeQuote, setActiveQuote] = useState('');
  const [racers, setRacers] = useState<RaceRacer[]>([]);
  
  const [playerSession, setPlayerSession] = useState<TypingSession | null>(null);
  const [playerRank, setPlayerRank] = useState(1);
  
  const racersRef = useRef<RaceRacer[]>([]);
  const intervalRef = useRef<number | null>(null);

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

  // Initialize Lobby quote and participants
  const setupRace = () => {
    const quote = DEFAULT_QUOTES[Math.floor(Math.random() * DEFAULT_QUOTES.length)];
    setActiveQuote(quote);

    // AI configurations based on difficulty
    const botConfig = {
      easy: [
        { name: 'SnailCaret', baseWpm: 25 },
        { name: 'SwiftFinger_Bot', baseWpm: 38 },
        { name: 'KeyboardTrainee', baseWpm: 30 }
      ],
      medium: [
        { name: 'MonkeyTyperBot', baseWpm: 52 },
        { name: 'SpaceBarSpecialist', baseWpm: 46 },
        { name: 'CaretPilot', baseWpm: 58 }
      ],
      hard: [
        { name: 'CyberRacer', baseWpm: 78 },
        { name: 'MacroGlider', baseWpm: 84 },
        { name: 'TypeSlayer', baseWpm: 72 }
      ],
      sonic: [
        { name: 'KeyboardGod', baseWpm: 122 },
        { name: 'MechanicalApex', baseWpm: 110 },
        { name: 'FingerFriction', baseWpm: 115 }
      ],
    }[difficulty];

    const initialRacers: RaceRacer[] = [
      { id: 'player', name: 'You (Player)', avatar: '🏎️', isAI: false, wpm: 0, progress: 0, finished: false },
      ...botConfig.map((bot, i) => ({
        id: `bot_${i}`,
        name: bot.name,
        avatar: ['🚀', '🛸', '🏍️', '🚁'][i] || '🚗',
        isAI: true,
        wpm: bot.baseWpm,
        progress: 0,
        finished: false
      }))
    ];

    setRacers(initialRacers);
    racersRef.current = initialRacers;
    setRaceState('countdown');
    setCountdown(3);
  };

  // Countdown timer handler
  useEffect(() => {
    if (raceState !== 'countdown') return;

    playTickSound(settings.soundVolume);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setRaceState('racing');
          startAiRacerLogic();
          return 0;
        }
        playTickSound(settings.soundVolume);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [raceState]);

  // Handle cleanup of AI racer logic intervals on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // AI Racing progress tick simulation
  const startAiRacerLogic = () => {
    const totalChars = activeQuote.length;
    let finishedBotsCount = 0;
    const startMs = Date.now();

    const interval = setInterval(() => {
      const elapsedSec = (Date.now() - startMs) / 1000;

      const updated = racersRef.current.map((racer) => {
        if (!racer.isAI) return racer; // Player handled by typing engine
        if (racer.finished) return racer;

        // Calculate progress based on WPM. Character typing rate = WPM * 5 chars per min
        const typedChars = (racer.wpm * 5) * (elapsedSec / 60);
        let progress = Math.min(100, Math.round((typedChars / totalChars) * 100));

        // Add variance to movement
        const randomVariation = Math.floor(Math.random() * 5) - 2;
        progress = Math.max(0, Math.min(100, progress + randomVariation));

        const finished = progress >= 100;
        if (finished) finishedBotsCount++;

        return {
          ...racer,
          progress,
          finished,
          finishTime: finished && racer.finishTime === undefined ? elapsedSec : racer.finishTime
        };
      });

      setRacers(updated);
      racersRef.current = updated;

      // Stop loop if everyone finished
      const allFinished = updated.every(r => r.finished);
      if (allFinished && intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }, 400);

    intervalRef.current = interval as any;
  };

  // Callback when human player finishes typing the quote
  const handlePlayerFinished = (
    session: TypingSession,
    timeline: { wpm: number[]; accuracy: number[]; time: number[] }
  ) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Set player progress to 100% and record metrics
    const playerFinishTime = session.duration;
    
    // Find final rankings
    const finishedRacersSorted = racersRef.current
      .map((r) => {
        if (r.id === 'player') {
          return { ...r, progress: 100, finished: true, finishTime: playerFinishTime, wpm: session.wpm };
        }
        return r;
      })
      .sort((a, b) => {
        // Sort by finished first, then fastest time
        if (a.finished && b.finished) return (a.finishTime || 0) - (b.finishTime || 0);
        if (a.finished) return -1;
        if (b.finished) return 1;
        return b.progress - a.progress;
      });

    const rankIdx = finishedRacersSorted.findIndex(r => r.id === 'player');
    const finalRank = rankIdx !== -1 ? rankIdx + 1 : 1;

    setRacers(finishedRacersSorted);
    setPlayerRank(finalRank);
    setPlayerSession(session);
    setRaceState('results');

    // Play victory/defeat sounds
    if (finalRank === 1) {
      playVictorySound(settings.soundVolume);
    } else {
      playDefeatSound(settings.soundVolume);
    }

    // Award bonus coins depending on finishing place!
    const finishCoins = { 1: 150, 2: 100, 3: 50, 4: 25 }[finalRank] || 15;
    onFinishedRace(session, finishCoins);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="multiplayer-lobby-view">
      
      {/* 1. LOBBY SCREEN */}
      {raceState === 'lobby' && (
        <div className={`rounded-3xl p-6 md:p-10 shadow-sm text-center space-y-6 border ${
          isLight ? 'bg-white border-slate-200' : isOled ? 'bg-zinc-950 border-zinc-900' : 'bg-slate-900/40 border-slate-800'
        }`}>
          <div className="max-w-md mx-auto text-center space-y-2">
            <div className={`inline-flex p-3 rounded-full border ${
              isLight ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-blue-950/40 border-blue-800/40 text-blue-400'
            }`}>
              <Users className="w-8 h-8" />
            </div>
            <h1 className={`text-xl md:text-2xl font-bold ${textPrimary}`}>Live Typing Grand Prix</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Test your typing limits in a simulated real-time drift race against experienced AI competitors. Choose your racing bracket and gear up.
            </p>
          </div>

          {/* Bracket selector */}
          <div className={`max-w-lg mx-auto p-5 rounded-2xl border ${
            isLight ? 'bg-slate-50 border-slate-200/60' : 'bg-slate-950/40 border-slate-905'
          }`}>
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-3">Choose Difficulty Bracket</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['easy', 'medium', 'hard', 'sonic'] as const).map((diff) => {
                const active = difficulty === diff;
                const info = {
                  easy: '30-40 WPM',
                  medium: '50-60 WPM',
                  hard: '70-80 WPM',
                  sonic: '110-120 WPM'
                }[diff];
                return (
                  <button
                    key={diff}
                    onClick={() => setDifficulty(diff)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                        : isLight
                        ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-bold capitalize">{diff}</span>
                    <span className="text-[9px] font-mono opacity-80">{info}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={setupRace}
            className="px-10 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-sm transition-all flex items-center gap-2 mx-auto cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" /> Form Racing Lobby
          </button>
        </div>
      )}

      {/* 2. COUNTDOWN SCREEN */}
      {raceState === 'countdown' && (
        <div className={`rounded-3xl p-10 min-h-[300px] flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden border ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : isOled ? 'bg-zinc-950 border-zinc-900 text-slate-100' : 'bg-slate-900/40 border-slate-800 text-slate-100'
        }`}>
          <span className="text-xs text-slate-500 font-mono tracking-widest uppercase">Revving Engines...</span>
          
          <div className={`w-32 h-32 rounded-full border flex items-center justify-center shadow-sm relative ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800'
          }`}>
            <span className="text-6xl font-extrabold text-blue-600 dark:text-blue-400 font-mono select-none">
              {countdown}
            </span>
          </div>
          
          <p className="text-sm text-slate-400 font-mono">Prepare your home row finger placement!</p>
        </div>
      )}

      {/* 3. ACTIVE RACING SCREEN */}
      {raceState === 'racing' && (
        <div className="space-y-6">
          {/* Track Visualizer Panel */}
          <div className={`rounded-2xl p-5 shadow-sm space-y-4 ${cardBg}`}>
            <div className={`flex items-center justify-between text-xs font-mono pb-2 border-b ${
              isLight ? 'border-slate-100 text-slate-600' : 'border-slate-800 text-slate-400'
            }`}>
              <span className="flex items-center gap-1.5"><Car className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Speedway Race Live Track</span>
              <span className={`text-[10px] border px-2.5 py-0.5 rounded-full animate-pulse uppercase tracking-wider font-bold ${
                isLight ? 'bg-red-50 border-red-100 text-red-600' : 'bg-red-950/40 border-red-800/40 text-red-400'
              }`}>Live race</span>
            </div>

            {/* Racers Lanes */}
            <div className="space-y-4 pt-2">
              {racers.map((racer) => {
                const isUser = racer.id === 'player';
                return (
                  <div key={racer.id} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className={`font-bold ${isUser ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-300'}`}>
                        {racer.name} {isUser && '🏁'}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {racer.progress >= 100 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">FINISHED</span>
                        ) : (
                          `${racer.progress}%`
                        )}
                      </span>
                    </div>
                    {/* Race lane track road */}
                    <div className={`w-full h-8 rounded-xl relative overflow-hidden flex items-center px-2 border ${
                      isLight ? 'bg-slate-50 border-slate-200/80' : 'bg-slate-950 border-slate-900/60'
                    }`}>
                      <div className={`absolute inset-x-0 h-[2px] border-t border-dashed ${
                        isLight ? 'border-slate-300/40' : 'border-slate-800/40'
                      }`}></div>
                      
                      {/* Animating racer car overlay */}
                      <div
                        style={{
                          left: `${Math.min(93, racer.progress)}%`,
                          transition: 'left 0.4s linear',
                        }}
                        className="absolute text-xl leading-none select-none"
                      >
                        {racer.avatar}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Typing engine */}
          <TypingEngine
            text={activeQuote}
            mode="multiplayer"
            subMode={`${difficulty} race`}
            durationLimitSeconds={null} // Word count speed test
            wordLimit={null}
            settings={settings}
            onKeyPress={() => {}}
            onFinished={handlePlayerFinished}
          />
        </div>
      )}

      {/* 4. RESULTS BRACKET SCREEN */}
      {raceState === 'results' && playerSession && (
        <div className="space-y-6 animate-fade-in">
          {/* Medal Standings Box */}
          <div className={`border p-6 md:p-8 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative ${
            isLight ? 'bg-white border-slate-200 text-slate-900' : isOled ? 'bg-zinc-950 border-zinc-900 text-slate-100' : 'bg-slate-900/40 border-slate-800/80 text-slate-100'
          }`}>
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-full border ${
                isLight ? 'bg-amber-50 border-amber-100 text-amber-600' : 'bg-amber-950/20 border-amber-800/20 text-amber-400'
              }`}>
                <Trophy className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 uppercase tracking-wider font-bold">Race Complete</span>
                <h2 className="text-xl font-bold">
                  {playerRank === 1
                    ? '🏆 Podium Champion!'
                    : `You finished in ${
                        { 2: '2nd Place', 3: '3rd Place', 4: '4th Place' }[playerRank] || `${playerRank}th Place`
                      }!`}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Simulated racing results compiled and reward tokens credited.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className={`border p-3 rounded-xl text-center min-w-[90px] ${innerCardBg}`}>
                <span className="text-[10px] text-slate-500 font-mono">Rank</span>
                <div className="text-xl font-black text-amber-500 font-mono">#{playerRank}</div>
              </div>
              <div className={`border p-3 rounded-xl text-center min-w-[90px] ${innerCardBg}`}>
                <span className="text-[10px] text-slate-500 font-mono">My WPM</span>
                <div className="text-xl font-black text-blue-600 dark:text-blue-400 font-mono">{playerSession.wpm}</div>
              </div>
            </div>
          </div>

          {/* Race times list */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className={`rounded-2xl p-5 shadow-sm md:col-span-2 ${cardBg}`}>
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-3 block">Final Race Standings</span>
              <div className="space-y-2 font-mono text-xs">
                {racers.map((racer, index) => {
                  const place = index + 1;
                  const isPlayer = racer.id === 'player';
                  const medal = { 1: '🥇', 2: '🥈', 3: '🥉' }[place] || '🚗';

                  return (
                    <div
                      key={racer.id}
                      className={`p-3 rounded-lg border flex items-center justify-between ${
                        isPlayer
                          ? isLight ? 'bg-blue-50 border-blue-200 text-slate-800' : 'bg-blue-950/20 border-blue-500/30'
                          : innerCardBg
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-base">{medal}</span>
                        <span className={`font-bold ${isPlayer ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                          {racer.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`font-bold ${textPrimary}`}>{racer.wpm} WPM</span>
                        <span className="text-[10px] text-slate-500 block">
                          Time: {racer.finishTime ? `${racer.finishTime.toFixed(2)}s` : 'DNF'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick stats & action card */}
            <div className={`rounded-2xl p-5 shadow-sm flex flex-col justify-between ${cardBg}`}>
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">Race Summary</span>
                <div className="text-xs space-y-2">
                  <div className={`flex justify-between border-b pb-1.5 ${isLight ? 'border-slate-100' : 'border-slate-800/80'}`}>
                    <span className="text-slate-500">Drill Accuracy</span>
                    <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">{playerSession.accuracy}%</span>
                  </div>
                  <div className={`flex justify-between border-b pb-1.5 ${isLight ? 'border-slate-100' : 'border-slate-800/80'}`}>
                    <span className="text-slate-500">Drill Duration</span>
                    <span className={`font-bold font-mono ${textPrimary}`}>{playerSession.duration}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Backspaces Corrected</span>
                    <span className="font-bold font-mono text-purple-600 dark:text-purple-400">{playerSession.keystrokes.backspaces}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setRaceState('lobby')}
                className={`mt-6 w-full py-2.5 rounded-lg border font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  isLight 
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800' 
                    : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" /> Start New Race
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
