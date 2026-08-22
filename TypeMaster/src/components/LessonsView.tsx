/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lesson } from '../types';
import { BookOpen, Accessibility, Laptop, CheckCircle2, Sparkles } from 'lucide-react';
import { DEFAULT_LESSONS } from '../lessons';

interface LessonsViewProps {
  onSelectLesson: (lesson: Lesson) => void;
  completedLessonIds: string[];
  theme?: string;
}

export default function LessonsView({ 
  onSelectLesson, 
  completedLessonIds,
  theme = 'dark',
}: LessonsViewProps) {
  const [selectedDifficulty, setSelectedDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Programming'>('Beginner');
  const [activeGuideTab, setActiveGuideTab] = useState<'posture' | 'placement' | 'tips'>('posture');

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

  const filteredLessons = DEFAULT_LESSONS.filter(l => l.difficulty === selectedDifficulty);

  return (
    <div className="space-y-6 max-w-4xl mx-auto" id="lessons-learning-portal">
      
      {/* Learning Dashboard Welcome Banner */}
      <div className={`p-6 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm ${
        isLight ? 'bg-white border-slate-200 text-slate-900' : isOled ? 'bg-zinc-950 border-zinc-900 text-slate-100' : 'bg-slate-900/40 border-slate-800/80 text-slate-100'
      }`}>
        <div className="max-w-xl">
          <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full inline-block mb-2 border ${
            isLight ? 'bg-blue-50 border-blue-100 text-blue-700' : 'bg-blue-950/40 border-blue-800/40 text-blue-400'
          }`}>Touch Typing Academy</span>
          <h1 className="text-lg md:text-xl font-bold">Learn to Type without Looking</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            By building tactile muscle memory, your typing speed and coding efficiency will skyrocket. Work through these structured tutorials sequentially. Never look down!
          </p>
        </div>
        <div className="flex gap-4">
          <div className={`border p-4 rounded-xl text-center min-w-[120px] ${innerCardBg}`}>
            <span className="text-[10px] text-slate-500 font-mono block">Progress</span>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
              {completedLessonIds.length} / {DEFAULT_LESSONS.length}
            </div>
            <span className="text-[9px] text-slate-500 font-mono">Lessons cleared</span>
          </div>
        </div>
      </div>

      {/* Ergonomic Posture & Keyboard Position Guides */}
      <div className={`p-5 rounded-2xl shadow-sm ${cardBg}`}>
        <div className={`flex border-b pb-2 mb-4 gap-4 overflow-x-auto text-xs font-mono ${
          isLight ? 'border-slate-100' : 'border-slate-800'
        }`}>
          <button
            onClick={() => setActiveGuideTab('posture')}
            className={`pb-2 px-1 transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
              activeGuideTab === 'posture' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-400'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" /> 1. Ergonomic Posture
          </button>
          <button
            onClick={() => setActiveGuideTab('placement')}
            className={`pb-2 px-1 transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
              activeGuideTab === 'placement' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-400'
            }`}
          >
            <Accessibility className="w-3.5 h-3.5" /> 2. Home Row Placement
          </button>
          <button
            onClick={() => setActiveGuideTab('tips')}
            className={`pb-2 px-1 transition-all flex items-center gap-1.5 cursor-pointer border-b-2 ${
              activeGuideTab === 'tips' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> 3. Muscle Memory Tips
          </button>
        </div>

        {/* Posture guidelines */}
        {activeGuideTab === 'posture' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <div className={`p-4 rounded-xl border ${innerCardBg}`}>
              <span className={`font-bold block mb-1 ${textPrimary}`}>📐 Wrist Position</span>
              Hover your wrists above the table level. Keep them straight. Do not rest your palms heavily on the desk as it strains the tendons.
            </div>
            <div className={`p-4 rounded-xl border ${innerCardBg}`}>
              <span className={`font-bold block mb-1 ${textPrimary}`}>🧍 Spine Alignment</span>
              Sit completely upright. Keep your elbows bent at a comfortable 90-degree angle. Keep your monitor at direct eye level.
            </div>
            <div className={`p-4 rounded-xl border ${innerCardBg}`}>
              <span className={`font-bold block mb-1 ${textPrimary}`}>👀 Vision Control</span>
              Train your eyes to focus solely on the text prompt. Looking down at your keyboard breaks flow and interrupts muscle feedback.
            </div>
          </div>
        )}

        {/* Home row guides */}
        {activeGuideTab === 'placement' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <div className={`p-4 rounded-xl border ${innerCardBg}`}>
              <span className="font-bold text-blue-600 dark:text-blue-400 block mb-1">🖐️ Left Hand Positions</span>
              Pinky on <span className={`font-mono px-1 rounded border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>A</span>, Ring finger on <span className={`font-mono px-1 rounded border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>S</span>, Middle finger on <span className={`font-mono px-1 rounded border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>D</span>, Index finger rests on <span className={`font-mono px-1 rounded border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>F</span>. Notice the physical tactile ridge on the <span className="font-mono text-blue-500">F</span> key!
            </div>
            <div className={`p-4 rounded-xl border ${innerCardBg}`}>
              <span className="font-bold text-blue-600 dark:text-blue-400 block mb-1">🖐️ Right Hand Positions</span>
              Index rests on <span className={`font-mono px-1 rounded border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>J</span> (also features a physical ridge!), Middle finger on <span className={`font-mono px-1 rounded border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>K</span>, Ring finger on <span className={`font-mono px-1 rounded border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>L</span>, Pinky rests on <span className={`font-mono px-1 rounded border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>;</span>.
            </div>
          </div>
        )}

        {/* Pro tips */}
        {activeGuideTab === 'tips' && (
          <div className={`p-4 rounded-xl border text-xs leading-relaxed text-slate-500 dark:text-slate-400 space-y-2.5 ${innerCardBg}`}>
            <p>🔄 <span className={`font-bold ${textPrimary}`}>Accuracy is everything:</span> If you type fast but make mistakes, you actually type slower due to correcting backspaces. Focus on 100% accuracy first; your speed will naturally escalate over time.</p>
            <p>🧘 <span className={`font-bold ${textPrimary}`}>Consistency over force:</span> Hit the keys lightly. Let your fingers glide. Relax your shoulders. Typing should feel like smooth piano playing, not physical strain.</p>
            <p>⌨️ <span className={`font-bold ${textPrimary}`}>Return to home row:</span> After reaching for a key on the top or bottom rows, immediately pull that finger back to its home station. This ensures you maintain a consistent physical baseline coordinate.</p>
          </div>
        )}
      </div>

      {/* Structured Lessons Filter Selection */}
      <div className="space-y-4">
        <div className={`flex border-b pb-3 justify-between items-center flex-wrap gap-3 ${isLight ? 'border-slate-100' : 'border-slate-800'}`}>
          <div className="flex gap-2 flex-wrap">
            {(['Beginner', 'Intermediate', 'Advanced', 'Programming'] as const).map((diff) => {
              const active = selectedDifficulty === diff;
              const count = DEFAULT_LESSONS.filter(l => l.difficulty === diff).length;
              return (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                      : isLight 
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                      : 'bg-slate-950 hover:bg-slate-900 border-slate-850 text-slate-400'
                  }`}
                >
                  {diff} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Lesson Cards Grid list */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLessons.map((lesson) => {
            const completed = completedLessonIds.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className={`p-5 rounded-xl border transition-all duration-200 flex flex-col justify-between hover:scale-[1.005] ${
                  completed
                    ? isLight 
                      ? 'bg-slate-50 border-slate-200 text-slate-500 shadow-sm opacity-80' 
                      : 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-70'
                    : cardBg
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2.5">
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                      isLight ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-slate-950 border-slate-850 text-slate-400'
                    }`}>
                      {lesson.category}
                    </span>
                    {completed ? (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Completed
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-mono">Uncompleted</span>
                    )}
                  </div>

                  <h3 className={`text-sm font-bold mb-1 ${textPrimary}`}>{lesson.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-sans line-clamp-2 leading-relaxed mb-4">
                    {lesson.instruction}
                  </p>
                </div>

                <div className={`pt-3 border-t flex justify-between items-center ${isLight ? 'border-slate-100' : 'border-slate-800/40'}`}>
                  <span className="text-[10px] font-mono text-slate-500 italic max-w-[200px] truncate">
                    {lesson.fingerGuide}
                  </span>
                  
                  <button
                    onClick={() => onSelectLesson(lesson)}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer transition-colors"
                  >
                    Start Training <BookOpen className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
