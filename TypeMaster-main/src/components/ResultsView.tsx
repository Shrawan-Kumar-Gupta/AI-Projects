/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TypingSession, AIAnalysis } from '../types';
import { Trophy, RefreshCw, Zap, Percent, Clock, Share2, Award, BookOpen, ArrowRight } from 'lucide-react';

interface ResultsViewProps {
  session: TypingSession;
  timeline: { wpm: number[]; accuracy: number[]; time: number[]; mistakesAtKey: string[] };
  xpEarned: number;
  coinsEarned: number;
  onRestart: () => void;
  onNextLesson?: () => void;
  hasMoreLessons?: boolean;
  theme?: string;
}

export default function ResultsView({
  session,
  timeline,
  xpEarned,
  coinsEarned,
  onRestart,
  onNextLesson,
  hasMoreLessons,
  theme = 'dark',
}: ResultsViewProps) {
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [copied, setCopied] = useState(false);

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

  // Fetch AI Analysis from backend Express API
  useEffect(() => {
    let active = true;
    const fetchAIReview = async () => {
      setLoadingAI(true);
      try {
        const response = await fetch('/api/analyze-typing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            wpm: session.wpm,
            rawWpm: session.rawWpm,
            accuracy: session.accuracy,
            duration: session.duration,
            keystrokes: session.keystrokes,
            mistakesAtKey: timeline.mistakesAtKey,
          }),
        });
        if (!response.ok) throw new Error('AI analysis failed');
        const data = await response.json();
        if (active) {
          setAiAnalysis(data);
        }
      } catch (error) {
        console.error('Error fetching AI insights:', error);
        if (active) {
          setAiAnalysis({
            struggles: ['Inconsistent keystroke delays on uppercase shifts.'],
            strengths: ['Great recovery speed following backspace usage.', 'Exceptional accuracy on common letters.'],
            suggestions: ['Practice the "Home Row Basics" lesson to lock in posture.', 'Keep your wrists elevated to reduce backspace count.'],
            summary: 'You did a fantastic job! Keep training to break through your threshold.'
          });
        }
      } finally {
        if (active) {
          setLoadingAI(false);
        }
      };
    };

    fetchAIReview();
    return () => {
      active = false;
    };
  }, [session]);

  const handleShare = () => {
    const textToCopy = `TypeMaster AI Speed Test! 🚀\nSpeed: ${session.wpm} WPM\nAccuracy: ${session.accuracy}%\nConsistency: ${session.consistency}%\nEarned: +${xpEarned} XP | +${coinsEarned} Coins\nJoin the race at TypeMaster AI!`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  // Custom high-fidelity responsive SVG Line Graph calculation
  const renderSpeedGraph = () => {
    const dataPoints = timeline.wpm;
    if (dataPoints.length === 0) return null;

    const width = 500;
    const height = 150;
    const padding = 20;

    const minVal = 0;
    const maxVal = Math.max(120, ...dataPoints) + 10;

    const getX = (index: number) => {
      if (dataPoints.length <= 1) return width / 2;
      return padding + (index / (dataPoints.length - 1)) * (width - padding * 2);
    };

    const getY = (val: number) => {
      return height - padding - ((val - minVal) / (maxVal - minVal)) * (height - padding * 2);
    };

    // Build the SVG path string
    let pathString = '';
    dataPoints.forEach((val, i) => {
      const x = getX(i);
      const y = getY(val);
      if (i === 0) {
        pathString += `M ${x} ${y}`;
      } else {
        pathString += ` L ${x} ${y}`;
      }
    });

    let fillPathString = '';
    if (dataPoints.length > 0) {
      fillPathString = `${pathString} L ${getX(dataPoints.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z`;
    }

    const gridLineColor = isLight ? '#E2E8F0' : '#1E293B';
    const fillGradStart = isLight ? '#3B82F6' : '#2563EB';

    return (
      <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="speedGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillGradStart} stopOpacity="0.15" />
            <stop offset="100%" stopColor={fillGradStart} stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Horizontal gridlines */}
        {[0, 0.5, 1].map((ratio, idx) => {
          const val = Math.round(minVal + ratio * (maxVal - minVal));
          const y = getY(val);
          return (
            <g key={idx}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} stroke={gridLineColor} strokeWidth="1" strokeDasharray="3,3" />
              <text x={padding + 5} y={y - 4} fill="#64748B" fontSize="8" className="font-mono">
                {val} WPM
              </text>
            </g>
          );
        })}

        {/* Speed Area & Line */}
        <path d={fillPathString} fill="url(#speedGrad)" />
        <path d={pathString} fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />

        {/* Data points dots */}
        {dataPoints.map((val, i) => (
          <circle
            key={i}
            cx={getX(i)}
            cy={getY(val)}
            r="3"
            className="fill-blue-600 stroke-white dark:stroke-slate-950 stroke-1.5"
          />
        ))}
      </svg>
    );
  };

  // Group mistakes key-value to find weakest key letters
  const sortedMistakes = Object.entries(
    timeline.mistakesAtKey.reduce((acc: { [k: string]: number }, key) => {
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="session-results-dashboard">
      
      {/* Top Banner with Performance Medal */}
      <div className={`p-6 md:p-8 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden border ${
        isLight ? 'bg-white border-slate-200 text-slate-900 shadow-sm' : isOled ? 'bg-zinc-950 border-zinc-900 text-slate-100' : 'bg-slate-900/40 border-slate-800/80 text-slate-100'
      }`}>
        <div className="flex items-center gap-4 text-left">
          <div className={`p-4 rounded-full border ${
            isLight ? 'bg-blue-50 border-blue-100 text-blue-600' : 'bg-blue-950/40 border-blue-800/40 text-blue-400'
          }`}>
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 uppercase tracking-wider font-bold">Session Review</span>
            <h1 className="text-xl md:text-2xl font-bold">Amazing Performance!</h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">Excellent speed control and finger muscle-memory in action.</p>
          </div>
        </div>

        {/* Gained XP and Coins Badge */}
        <div className="flex gap-4 shrink-0">
          <div className={`border p-3 rounded-xl text-center min-w-[80px] ${innerCardBg}`}>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">Coins</span>
            <div className="text-lg font-bold text-amber-600 dark:text-amber-400">+{coinsEarned}</div>
          </div>
          <div className={`border p-3 rounded-xl text-center min-w-[80px] ${innerCardBg}`}>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">XP Rewards</span>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">+{xpEarned}</div>
          </div>
        </div>
      </div>

      {/* Core Scorecards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Speed */}
        <div className={`p-5 rounded-2xl flex flex-col justify-between transition-all ${cardBg}`}>
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">Speed (WPM)</span>
            <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-4 text-left">
            <span className="text-3xl font-bold font-mono text-blue-600 dark:text-blue-400">{session.wpm}</span>
            <span className="text-[10px] text-slate-500 block mt-1">Raw speed: {session.rawWpm} WPM</span>
          </div>
        </div>

        {/* Accuracy */}
        <div className={`p-5 rounded-2xl flex flex-col justify-between transition-all ${cardBg}`}>
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">Accuracy</span>
            <Percent className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-4 text-left">
            <span className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{session.accuracy}%</span>
            <span className="text-[10px] text-slate-500 block mt-1">Perfect target: 100%</span>
          </div>
        </div>

        {/* Consistency */}
        <div className={`p-5 rounded-2xl flex flex-col justify-between transition-all ${cardBg}`}>
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">Consistency</span>
            <Award className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="mt-4 text-left">
            <span className="text-3xl font-bold font-mono text-purple-600 dark:text-purple-400">{session.consistency}%</span>
            <span className="text-[10px] text-slate-500 block mt-1">Rhythm uniformity</span>
          </div>
        </div>

        {/* Practice Time */}
        <div className={`p-5 rounded-2xl flex flex-col justify-between transition-all ${cardBg}`}>
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">Time</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-4 text-left">
            <span className="text-3xl font-bold font-mono text-amber-600 dark:text-amber-400">{session.duration}s</span>
            <span className="text-[10px] text-slate-500 block mt-1">Elapsed test time</span>
          </div>
        </div>
      </div>

      {/* Main Content Split: Graph on Left, Keystroke breakdown on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Speed timeline Graph */}
        <div className={`rounded-2xl p-5 shadow-sm flex flex-col ${cardBg}`}>
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-4 block text-left">Speed (WPM) Timeline</span>
          <div className={`h-40 w-full rounded-xl p-2 border ${
            isLight ? 'bg-slate-50 border-slate-100' : 'bg-slate-950/40 border-slate-900'
          }`}>
            {renderSpeedGraph()}
          </div>
          <div className="flex justify-between items-center mt-3 text-[10px] text-slate-500 font-mono">
            <span>0s (Start)</span>
            <span>Progress timeline (Seconds)</span>
            <span>{session.duration}s (Finish)</span>
          </div>
        </div>

        {/* Keystroke analysis stats */}
        <div className={`rounded-2xl p-5 shadow-sm flex flex-col justify-between ${cardBg}`}>
          <div>
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-4 block text-left">Keystroke Breakdown</span>
            <div className="space-y-2">
              <div className={`flex justify-between text-xs py-1.5 border-b ${isLight ? 'border-slate-100' : 'border-slate-800'}`}>
                <span className="text-slate-500">Correct Characters</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">{session.keystrokes.correct}</span>
              </div>
              <div className={`flex justify-between text-xs py-1.5 border-b ${isLight ? 'border-slate-100' : 'border-slate-800'}`}>
                <span className="text-slate-500">Incorrect Letters</span>
                <span className="text-rose-600 dark:text-rose-400 font-bold font-mono">{session.keystrokes.incorrect}</span>
              </div>
              <div className={`flex justify-between text-xs py-1.5 border-b ${isLight ? 'border-slate-100' : 'border-slate-800'}`}>
                <span className="text-slate-500">Extra Keystrokes</span>
                <span className={`font-mono ${textPrimary}`}>{session.keystrokes.extra}</span>
              </div>
              <div className={`flex justify-between text-xs py-1.5 border-b ${isLight ? 'border-slate-100' : 'border-slate-800'}`}>
                <span className="text-slate-500">Skipped Characters</span>
                <span className="text-amber-600 dark:text-amber-500 font-mono">{session.keystrokes.missed}</span>
              </div>
              <div className="flex justify-between text-xs py-1.5">
                <span className="text-slate-500">Backspaces Pressed</span>
                <span className="text-purple-600 dark:text-purple-400 font-bold font-mono">{session.keystrokes.backspaces}</span>
              </div>
            </div>
          </div>

          {/* Weak keys heatmap summary */}
          {sortedMistakes.length > 0 ? (
            <div className={`mt-4 pt-3 border-t ${isLight ? 'border-slate-100' : 'border-slate-800/50'}`}>
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-2 text-left">Struggled Keys</span>
              <div className="flex flex-wrap gap-1.5">
                {sortedMistakes.slice(0, 5).map(([char, count]) => (
                  <span key={char} className={`px-2 py-0.5 rounded border text-xs font-mono ${
                    isLight ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-rose-950/20 border-rose-900/20 text-rose-300'
                  }`}>
                    {char.toUpperCase()} ({count}x)
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className={`mt-4 text-xs text-slate-500 italic text-center pt-3 border-t ${
              isLight ? 'border-slate-100' : 'border-slate-800/50'
            }`}>
              No typing errors made! Excellent finger work!
            </div>
          )}
        </div>
      </div>

      {/* Gemini AI Coach Panel */}
      <div className={`rounded-2xl p-6 shadow-sm relative overflow-hidden border ${
        isLight ? 'bg-white border-slate-200' : isOled ? 'bg-zinc-950 border-zinc-900' : 'bg-slate-900/40 border-slate-800'
      }`} id="ai-coach-section">
        <div className="flex items-center gap-2 mb-4">
          <span className={`text-[9px] font-mono px-2.5 py-0.5 rounded-full font-bold border ${
            isLight ? 'bg-purple-50 border-purple-100 text-purple-700' : 'bg-purple-955/40 border-purple-800/40 text-purple-300'
          }`}>AI COACH</span>
          <h2 className={`text-base font-bold ${textPrimary}`}>TypeMaster AI Feedback Coach</h2>
        </div>

        {loadingAI ? (
          <div className="py-6 flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
            <p className="text-xs text-slate-500 font-mono">Gemini AI analyzing typing rhythm and hand movements...</p>
          </div>
        ) : aiAnalysis ? (
          <div className="space-y-4 text-left">
            <p className="text-slate-600 dark:text-slate-300 text-xs md:text-sm leading-relaxed border-l-2 border-purple-600 pl-4 py-0.5">
              "{aiAnalysis.summary}"
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Strengths */}
              <div className={`p-4 rounded-xl border ${innerCardBg}`}>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider font-mono">Strengths</span>
                <ul className="mt-2 text-xs text-slate-500 dark:text-slate-400 space-y-1.5 list-disc pl-4 leading-relaxed">
                  {aiAnalysis.strengths.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>

              {/* Struggles */}
              <div className={`p-4 rounded-xl border ${innerCardBg}`}>
                <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider font-mono">Struggles</span>
                <ul className="mt-2 text-xs text-slate-500 dark:text-slate-400 space-y-1.5 list-disc pl-4 leading-relaxed">
                  {aiAnalysis.struggles.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>

              {/* Suggestions */}
              <div className={`p-4 rounded-xl border ${innerCardBg}`}>
                <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider font-mono">Action Items</span>
                <ul className="mt-2 text-xs text-slate-500 dark:text-slate-400 space-y-1.5 list-disc pl-4 leading-relaxed">
                  {aiAnalysis.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">No feedback generated.</p>
        )}
      </div>

      {/* Lower Buttons and Navigation row */}
      <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t ${
        isLight ? 'border-slate-100' : 'border-slate-800/40'
      }`}>
        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={onRestart}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 border px-5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isLight 
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800' 
                : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Restart Test
          </button>
          
          <button
            onClick={handleShare}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 border px-5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isLight 
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800' 
                : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" /> {copied ? 'Copied!' : 'Share Result'}
          </button>

          <button
            onClick={handlePrint}
            className={`hidden sm:flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-[10px] font-mono cursor-pointer border ${
              isLight 
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-500' 
                : 'bg-slate-900 hover:bg-slate-850 border-slate-850 text-slate-400'
            }`}
          >
            Print
          </button>
        </div>

        {onNextLesson && hasMoreLessons && (
          <button
            onClick={onNextLesson}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2.5 rounded-lg text-xs transition-all shadow-sm cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" /> Next Lesson <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
