/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserStats, TypingSession, Achievement } from '../types';
import { Trophy, TrendingUp, Calendar, Coins, Key, Flame } from 'lucide-react';

interface DashboardProps {
  stats: UserStats;
  history: TypingSession[];
  achievements: Achievement[];
  onClaimAchievement: (id: string) => void;
  onClearHistory: () => void;
  theme?: string;
}

export default function Dashboard({
  stats,
  history,
  achievements,
  onClaimAchievement,
  onClearHistory,
  theme = 'dark',
}: DashboardProps) {
  const isLight = theme === 'light';
  const isOled = theme === 'oled';

  const cardBg = isLight 
    ? 'bg-white border border-slate-200 shadow-sm text-slate-900' 
    : isOled 
    ? 'bg-zinc-950 border border-zinc-900 text-slate-100' 
    : 'bg-slate-900/40 border border-slate-800/80 text-slate-100';
    
  const textPrimary = isLight ? 'text-slate-900' : 'text-slate-100';
  const textSecondary = isLight ? 'text-slate-500' : 'text-slate-400';
  const innerBg = isLight ? 'bg-slate-50 border border-slate-200/50' : 'bg-slate-950/50 border border-slate-900/50';

  // Simple calendar/activity heat-map helper
  const renderActivityMap = () => {
    const days = 28; // Past 4 weeks
    const blocks: React.ReactNode[] = [];
    
    // Group history dates
    const dateCounts: { [d: string]: number } = {};
    history.forEach((session) => {
      const dStr = session.timestamp.split('T')[0];
      dateCounts[dStr] = (dateCounts[dStr] || 0) + 1;
    });

    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      const count = dateCounts[dStr] || 0;

      let color = isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950 border-slate-900';
      if (count > 0 && count < 3) color = 'bg-emerald-500/15 border-emerald-500/20';
      else if (count >= 3 && count < 6) color = 'bg-emerald-500/40 border-emerald-500/30';
      else if (count >= 6) color = 'bg-emerald-500 border-emerald-400/50';

      blocks.push(
        <div
          key={i}
          title={`${dStr}: ${count} session(s)`}
          className={`w-3.5 h-3.5 rounded border transition-all ${color}`}
        ></div>
      );
    }

    return (
      <div className="flex flex-wrap gap-1 max-w-[160px]">
        {blocks}
      </div>
    );
  };

  // Weak Keys visual keyboard heatmap list (A-Z)
  const renderWeakKeysHeatmap = () => {
    const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
    return (
      <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 pt-3">
        {alphabet.map((letter) => {
          const errors = stats.weakKeys[letter] || 0;
          const correct = stats.correctKeys[letter] || 0;
          
          let color = isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-slate-950 border-slate-850 text-slate-400';
          let intensityText = 'Perfect';
          
          if (errors > 0) {
            const ratio = errors / (correct + errors);
            if (ratio < 0.15) {
              color = 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-300';
              intensityText = 'Minor struggles';
            } else if (ratio < 0.35) {
              color = 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300';
              intensityText = 'Struggling';
            } else {
              color = 'bg-rose-500 border-rose-500 text-white font-bold';
              intensityText = 'Critical weakness';
            }
          } else if (correct > 0) {
            color = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400';
          }

          return (
            <div
              key={letter}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border text-sm uppercase transition-all select-none ${color}`}
              title={`${letter.toUpperCase()} - Correct: ${correct} | Errors: ${errors} (${intensityText})`}
            >
              <span className="font-mono font-bold text-xs">{letter}</span>
              <span className="text-[8px] font-mono opacity-60 mt-0.5">{errors}x</span>
            </div>
          );
        })}
      </div>
    );
  };

  // XP Progress percentages calculation
  const currentLevelXp = stats.xp % 1000;
  const xpPercent = Math.min(100, Math.round((currentLevelXp / 1000) * 100));

  // Daily goal: finish at least 3 speed tests.
  const todayStr = new Date().toISOString().split('T')[0];
  const testsToday = history.filter(s => s.timestamp.startsWith(todayStr)).length;
  const dailyGoalPercent = Math.min(100, Math.round((testsToday / 3) * 100));

  return (
    <div className="space-y-6" id="dashboard-main-pane">
      
      {/* Upper Account Progress Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Stats & XP bar */}
        <div className={`rounded-2xl p-6 shadow-sm flex flex-col justify-between border ${
          isLight ? 'bg-white border-slate-200' : isOled ? 'bg-zinc-950 border-zinc-900' : 'bg-slate-900/40 border-slate-800'
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center text-base font-bold text-white shadow-sm">
                TM
              </div>
              <div>
                <h2 className={`text-base font-bold ${textPrimary}`}>TypeMaster Candidate</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
                    isLight ? 'bg-blue-50 border-blue-100 text-blue-700' : 'bg-blue-950/40 border-blue-800/40 text-blue-300'
                  }`}>Level {stats.level}</span>
                  <span className="text-xs text-slate-500 font-mono">{stats.xp} Total XP</span>
                </div>
              </div>
            </div>

            {/* Streak & Coin counters */}
            <div className="flex gap-4">
              <div className={`flex items-center gap-2 border px-3 py-1.5 rounded-lg ${
                isLight ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-rose-950/20 border-rose-800/40 text-rose-300'
              }`}>
                <Flame className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <div className="text-left leading-none">
                  <div className="text-xs font-bold font-mono">{stats.currentStreak} days</div>
                  <span className="text-[9px] text-rose-500 font-mono block">Active Streak</span>
                </div>
              </div>

              <div className={`flex items-center gap-2 border px-3 py-1.5 rounded-lg ${
                isLight ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-amber-950/20 border-amber-800/40 text-amber-300'
              }`}>
                <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <div className="text-left leading-none">
                  <div className="text-xs font-bold font-mono">{stats.coins}</div>
                  <span className="text-[9px] text-amber-500 font-mono block">Coins</span>
                </div>
              </div>
            </div>
          </div>

          {/* Level Progress Indicator Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-xs text-slate-500 font-mono mb-1.5">
              <span>XP Goal</span>
              <span>{currentLevelXp} / 1000 XP ({xpPercent}%)</span>
            </div>
            <div className={`w-full h-2.5 rounded-full overflow-hidden border p-[2px] ${
              isLight ? 'bg-slate-100 border-slate-200/60' : 'bg-slate-950 border-slate-800/60'
            }`}>
              <div
                style={{ width: `${xpPercent}%` }}
                className="h-full bg-blue-600 rounded-full transition-all duration-500 shadow-sm"
              ></div>
            </div>
          </div>
        </div>

        {/* Daily Goal card */}
        <div className={`p-6 rounded-2xl shadow-sm flex flex-col justify-between ${cardBg}`}>
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Daily Goal</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">{testsToday}/3 Tests</span>
            </div>
            <h3 className={`text-sm font-bold ${textPrimary}`}>Daily Speed Drills</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Complete at least 3 typing speed tests today to keep your streak hot!</p>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/50">
            <div className={`w-full h-2 rounded-full overflow-hidden mb-2 ${
              isLight ? 'bg-slate-100' : 'bg-slate-950'
            }`}>
              <div
                style={{ width: `${dailyGoalPercent}%` }}
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              ></div>
            </div>
            <span className="text-[10px] font-mono text-slate-500 block text-right">
              {dailyGoalPercent}% Completed
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        <div className={`p-4 rounded-xl ${cardBg}`}>
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block tracking-wider">Total Drills</span>
          <span className={`text-xl font-bold font-mono mt-1 block ${textPrimary}`}>{stats.totalTests}</span>
        </div>
        <div className={`p-4 rounded-xl ${cardBg}`}>
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block tracking-wider">Average Speed</span>
          <span className="text-xl font-bold text-blue-600 dark:text-blue-400 font-mono mt-1 block">{stats.averageWpm} <span className="text-xs text-slate-500">WPM</span></span>
        </div>
        <div className={`p-4 rounded-xl ${cardBg}`}>
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block tracking-wider">Highest Speed</span>
          <span className="text-xl font-bold text-purple-600 dark:text-purple-400 font-mono mt-1 block">{stats.highestWpm} <span className="text-xs text-slate-500">WPM</span></span>
        </div>
        <div className={`p-4 rounded-xl ${cardBg}`}>
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block tracking-wider">Avg Accuracy</span>
          <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-1 block">{stats.averageAccuracy}%</span>
        </div>
        <div className={`p-4 rounded-xl ${cardBg}`}>
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block tracking-wider">Practice Time</span>
          <span className="text-xl font-bold text-amber-600 dark:text-amber-400 font-mono mt-1 block">{Math.round(stats.totalTimeSeconds / 60)} <span className="text-xs text-slate-500">Mins</span></span>
        </div>
      </div>

      {/* Main Splits: Heatmaps on left, Recent History and Achievements on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Heatmap column (alphabetical weak keys heatmap and calendar map) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Alphabet heatmap card */}
          <div className={`rounded-2xl p-5 shadow-sm ${cardBg}`}>
            <div className="flex items-center gap-1.5 mb-2">
              <Key className="w-4 h-4 text-rose-500" />
              <h3 className={`text-sm font-bold ${textPrimary}`}>Weak Keys & Typing Heatmap</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Heatmap coloring reveals keys you struggle with. Crimson signifies keys you make typing errors on. Dark Green indicates error-free keys.
            </p>
            {renderWeakKeysHeatmap()}
          </div>

          {/* Calendar Heatmap */}
          <div className={`rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${cardBg}`}>
            <div className="max-w-md">
              <div className="flex items-center gap-1.5 mb-1">
                <Calendar className="w-4 h-4 text-emerald-500" />
                <h3 className={`text-sm font-bold ${textPrimary}`}>Consistency Grid</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Visualize your practice consistency over the past 4 weeks. Each grid box represents a calendar day. Darker green blocks represent higher daily practice activity.
              </p>
            </div>
            <div className="flex flex-col items-center gap-2">
              {renderActivityMap()}
              <div className="flex gap-1.5 text-[9px] font-mono text-slate-500">
                <span>Less</span>
                <span className={`w-2.5 h-2.5 rounded ${isLight ? 'bg-slate-100 border border-slate-200' : 'bg-slate-950 border border-slate-900'}`}></span>
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/15"></span>
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/40"></span>
                <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span>
                <span>More</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side block: Achievements & Actions */}
        <div className="space-y-6">
          
          {/* Achievements Card list */}
          <div className={`rounded-2xl p-5 shadow-sm flex flex-col justify-between ${cardBg}`}>
            <div>
              <div className="flex items-center gap-1.5 mb-3">
                <Trophy className="w-4 h-4 text-amber-500" />
                <h3 className={`text-sm font-bold ${textPrimary}`}>Achievements Progress</h3>
              </div>
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {achievements.map((ach) => {
                  let progressText = 'Locked';
                  let met = false;

                  if (ach.requirementType === 'tests') {
                    progressText = `${stats.totalTests} / ${ach.requirementValue}`;
                    met = stats.totalTests >= ach.requirementValue;
                  } else if (ach.requirementType === 'wpm') {
                    progressText = `Peak: ${stats.highestWpm} / ${ach.requirementValue} WPM`;
                    met = stats.highestWpm >= ach.requirementValue;
                  } else if (ach.requirementType === 'accuracy') {
                    progressText = `${ach.requirementValue}% Accuracy met`;
                    met = stats.highestWpm > 0 && stats.averageAccuracy >= ach.requirementValue;
                  } else if (ach.requirementType === 'streak') {
                    progressText = `Streak: ${stats.highestStreak} / ${ach.requirementValue} days`;
                    met = stats.highestStreak >= ach.requirementValue;
                  } else if (ach.requirementType === 'coins') {
                    progressText = `Owned: ${stats.coins} / ${ach.requirementValue}`;
                    met = stats.coins >= ach.requirementValue;
                  }

                  return (
                    <div
                      key={ach.id}
                      className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        ach.unlocked
                          ? isLight ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-60' : 'bg-slate-950/20 border-slate-900 text-slate-500 opacity-60'
                          : met
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-200 ring-1 ring-amber-500/20'
                          : isLight ? 'bg-slate-50 border-slate-100 text-slate-600' : 'bg-slate-950/50 border-slate-900 text-slate-400'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className={`text-xs font-bold font-sans ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{ach.title}</span>
                        {met && !ach.unlocked && (
                          <span className="text-[9px] bg-amber-500 text-black px-1.5 py-0.5 rounded-full font-bold uppercase animate-pulse">Claimable</span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">{ach.description}</p>
                      <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/40 text-[9px] font-mono">
                        <span className="text-slate-500">{progressText}</span>
                        {!ach.unlocked && met ? (
                          <button
                            onClick={() => onClaimAchievement(ach.id)}
                            className="bg-amber-500 hover:bg-amber-400 text-black font-extrabold px-2 py-0.5 rounded cursor-pointer transition-all"
                          >
                            Claim Reward
                          </button>
                        ) : (
                          <span className="text-slate-400">+{ach.xpReward} XP / +{ach.coinReward} Coins</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent History Table card */}
      <div className={`rounded-2xl p-5 shadow-sm ${cardBg}`}>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className={`text-sm font-bold ${textPrimary}`}>Recent Typing History</h3>
          </div>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-[10px] text-slate-500 hover:text-slate-300 font-mono underline cursor-pointer"
            >
              Reset History Logs
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 italic">
            You haven't completed any typing drills yet! Complete a typing test to see your analytics.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-500 dark:text-slate-300 font-mono">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold text-[10px] uppercase">
                  <th className="pb-2">Date / Time</th>
                  <th className="pb-2">Mode</th>
                  <th className="pb-2">Submode</th>
                  <th className="pb-2 text-right">WPM</th>
                  <th className="pb-2 text-right">Accuracy</th>
                  <th className="pb-2 text-right">Consistency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {history.slice(0, 10).map((session, i) => (
                  <tr key={session.id || i} className="hover:bg-slate-50 dark:hover:bg-slate-900/10">
                    <td className="py-2.5 text-slate-400">{new Date(session.timestamp).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td className="py-2.5 capitalize">{session.mode}</td>
                    <td className="py-2.5 text-slate-400">{session.subMode}</td>
                    <td className="py-2.5 text-right font-bold text-blue-600 dark:text-blue-400">{session.wpm}</td>
                    <td className="py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">{session.accuracy}%</td>
                    <td className="py-2.5 text-right text-purple-600 dark:text-purple-400">{session.consistency}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
