/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { GameSettings, TypingSession } from '../types';
import { playKeySound, playErrorSound, playSuccessSound } from '../sound';

interface TypingEngineProps {
  text: string;
  mode: 'test' | 'lesson' | 'custom' | 'multiplayer';
  subMode: string;
  durationLimitSeconds: number | null; // null if word-count based
  wordLimit: number | null; // null if time based
  settings: GameSettings;
  onFinished: (
    session: TypingSession,
    timeline: { wpm: number[]; accuracy: number[]; time: number[]; mistakesAtKey: string[] }
  ) => void;
  onKeyPress: (key: string) => void;
}

export default function TypingEngine({
  text,
  mode,
  subMode,
  durationLimitSeconds,
  wordLimit,
  settings,
  onFinished,
  onKeyPress,
}: TypingEngineProps) {
  // Parsing original words
  const originalWords = text.split(/\s+/).filter(Boolean);
  
  // States
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [typedWords, setTypedWords] = useState<string[]>([]);
  
  const [startTime, setStartTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(durationLimitSeconds || 30);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isFailed, setIsFailed] = useState(false);

  // Statistics counters
  const [correctCharsCount, setCorrectCharsCount] = useState(0);
  const [incorrectCharsCount, setIncorrectCharsCount] = useState(0);
  const [extraCharsCount, setExtraCharsCount] = useState(0);
  const [backspacesCount, setBackspacesCount] = useState(0);
  
  // Timeline graphs tracking (every 1 second)
  const [timelineWpm, setTimelineWpm] = useState<number[]>([]);
  const [timelineAccuracy, setTimelineAccuracy] = useState<number[]>([]);
  const [timelineTime, setTimelineTime] = useState<number[]>([]);
  const [mistakesAtKey, setMistakesAtKey] = useState<string[]>([]);

  // DOM references
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset states when text changes
  useEffect(() => {
    setCurrentWordIndex(0);
    setCurrentInput('');
    setTypedWords(new Array(originalWords.length).fill(''));
    setStartTime(null);
    setTimeLeft(durationLimitSeconds || 30);
    setIsCompleted(false);
    setIsFailed(false);
    setCorrectCharsCount(0);
    setIncorrectCharsCount(0);
    setExtraCharsCount(0);
    setBackspacesCount(0);
    setTimelineWpm([]);
    setTimelineAccuracy([]);
    setTimelineTime([]);
    setMistakesAtKey([]);

    // Focus input on mount
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [text, durationLimitSeconds, wordLimit]);

  // Handle active countdown timer
  useEffect(() => {
    if (startTime === null || isCompleted || isFailed) return;

    const timer = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      
      // Calculate remaining time
      if (durationLimitSeconds !== null) {
        const remaining = Math.max(0, durationLimitSeconds - Math.floor(elapsed));
        setTimeLeft(remaining);

        // Track live metrics for graph
        const currentWpm = calculateLiveWpm(elapsed);
        const currentAcc = calculateLiveAccuracy();
        setTimelineWpm((prev) => [...prev, currentWpm]);
        setTimelineAccuracy((prev) => [...prev, currentAcc]);
        setTimelineTime((prev) => [...prev, Math.floor(elapsed)]);

        if (remaining <= 0) {
          clearInterval(timer);
          finishSession(elapsed);
        }
      } else {
        // Word limit mode countdowns elapsed time
        setTimeLeft(Math.floor(elapsed));
        
        const currentWpm = calculateLiveWpm(elapsed);
        const currentAcc = calculateLiveAccuracy();
        setTimelineWpm((prev) => [...prev, currentWpm]);
        setTimelineAccuracy((prev) => [...prev, currentAcc]);
        setTimelineTime((prev) => [...prev, Math.floor(elapsed)]);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime, isCompleted, isFailed]);

  // Keep input focused
  const handleContainerClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  // Live Metrics calculations
  const calculateLiveWpm = (elapsedSeconds: number) => {
    if (elapsedSeconds <= 0) return 0;
    // Standard typing speed calculation: (correct chars / 5) / minutes
    const minutes = elapsedSeconds / 60;
    return Math.round((correctCharsCount / 5) / minutes);
  };

  const calculateLiveAccuracy = () => {
    const total = correctCharsCount + incorrectCharsCount + extraCharsCount;
    if (total === 0) return 100;
    return Math.round((correctCharsCount / total) * 100);
  };

  // Typing state finisher
  const finishSession = (finalElapsedSeconds: number) => {
    setIsCompleted(true);
    playSuccessSound(settings.soundVolume);

    const elapsed = Math.max(1, finalElapsedSeconds);
    const finalWpm = Math.round((correctCharsCount / 5) / (elapsed / 60));
    const finalRawWpm = Math.round(((correctCharsCount + incorrectCharsCount + extraCharsCount) / 5) / (elapsed / 60));
    
    const totalKeystrokes = correctCharsCount + incorrectCharsCount + extraCharsCount;
    const finalAccuracy = totalKeystrokes === 0 ? 100 : Math.round((correctCharsCount / totalKeystrokes) * 100);

    const missedCount = originalWords.reduce((acc, word, idx) => {
      if (idx >= currentWordIndex) return acc + word.length;
      const typed = typedWords[idx] || '';
      return acc + Math.max(0, word.length - typed.length);
    }, 0);

    const session: TypingSession = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      mode,
      subMode,
      wpm: finalWpm,
      rawWpm: finalRawWpm,
      accuracy: finalAccuracy,
      consistency: Math.max(60, Math.round(95 - (backspacesCount * 0.8) - (incorrectCharsCount * 1.5))),
      duration: Math.round(elapsed),
      keystrokes: {
        correct: correctCharsCount,
        incorrect: incorrectCharsCount,
        extra: extraCharsCount,
        missed: missedCount,
        backspaces: backspacesCount,
      }
    };

    onFinished(session, {
      wpm: timelineWpm.length > 0 ? timelineWpm : [finalWpm],
      accuracy: timelineAccuracy.length > 0 ? timelineAccuracy : [finalAccuracy],
      time: timelineTime.length > 0 ? timelineTime : [Math.round(elapsed)],
      mistakesAtKey,
    });
  };

  // Keyboard inputs capture handler
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const key = e.key;

    // Trigger key visual callback in parent
    onKeyPress(key);

    // Prevent scrolling for spaces
    if (key === ' ') {
      e.preventDefault();
    }

    if (isCompleted || isFailed) return;

    // Start timer on first keystroke
    if (startTime === null && key.length === 1) {
      setStartTime(Date.now());
    }

    // Process Backspace
    if (key === 'Backspace') {
      setBackspacesCount((prev) => prev + 1);
      playKeySound(settings.activeSound, settings.soundVolume);

      if (currentInput.length > 0) {
        // Backspace inside active word
        const deletedChar = currentInput[currentInput.length - 1];
        const wordToCompare = originalWords[currentWordIndex];
        
        if (currentInput.length <= wordToCompare.length) {
          // It was a normal character
          if (deletedChar === wordToCompare[currentInput.length - 1]) {
            setCorrectCharsCount((prev) => Math.max(0, prev - 1));
          } else {
            setIncorrectCharsCount((prev) => Math.max(0, prev - 1));
          }
        } else {
          // It was an extra character
          setExtraCharsCount((prev) => Math.max(0, prev - 1));
        }

        const newInput = currentInput.slice(0, -1);
        setCurrentInput(newInput);
        
        // Update local typed words array
        const updated = [...typedWords];
        updated[currentWordIndex] = newInput;
        setTypedWords(updated);
      } else if (currentWordIndex > 0) {
        // Go back to previous word
        const prevIdx = currentWordIndex - 1;
        const prevWordInput = typedWords[prevIdx] || '';
        
        setCurrentWordIndex(prevIdx);
        setCurrentInput(prevWordInput);
      }
      return;
    }

    // Process Spacebar (Word Submission)
    if (key === ' ') {
      playKeySound(settings.activeSound, settings.soundVolume);
      
      const wordToCompare = originalWords[currentWordIndex];
      const restLength = Math.max(0, wordToCompare.length - currentInput.length);
      
      // Any remaining letters in current word count as incorrect / missed
      if (restLength > 0) {
        setIncorrectCharsCount((prev) => prev + restLength);
      }

      // Check if test ends
      const nextWordIdx = currentWordIndex + 1;
      
      if (nextWordIdx >= originalWords.length || (wordLimit !== null && nextWordIdx >= wordLimit)) {
        // Last word submitted
        const finalTyped = [...typedWords];
        finalTyped[currentWordIndex] = currentInput;
        setTypedWords(finalTyped);
        
        const elapsed = (Date.now() - (startTime || Date.now())) / 1000;
        finishSession(elapsed);
      } else {
        // Advance to next word
        const updated = [...typedWords];
        updated[currentWordIndex] = currentInput;
        setTypedWords(updated);

        setCurrentWordIndex(nextWordIdx);
        setCurrentInput('');
      }
      return;
    }

    // Capture standard single alphanumeric / punctuation keys
    if (key.length === 1) {
      const activeWord = originalWords[currentWordIndex];
      const targetChar = activeWord[currentInput.length];

      // If Hardcore mode is active and mistyped, trigger sudden death failure!
      if (settings.hardcoreMode && key !== targetChar) {
        playErrorSound(settings.soundVolume);
        setIsFailed(true);
        return;
      }

      if (key === targetChar) {
        setCorrectCharsCount((prev) => prev + 1);
        playKeySound(settings.activeSound, settings.soundVolume);
      } else {
        setIncorrectCharsCount((prev) => prev + 1);
        playErrorSound(settings.soundVolume);
        
        // Track the incorrect key for weak-keys heatmap
        if (targetChar) {
          setMistakesAtKey((prev) => [...prev, targetChar.toLowerCase()]);
        }
      }

      // If typing beyond word length, register extra characters
      if (currentInput.length >= activeWord.length) {
        setExtraCharsCount((prev) => prev + 1);
      }

      const newInput = currentInput + key;
      setCurrentInput(newInput);

      const updated = [...typedWords];
      updated[currentWordIndex] = newInput;
      setTypedWords(updated);

      // Check if it's the absolute end of the final word of the test
      const isFinalWord = currentWordIndex === originalWords.length - 1 || (wordLimit !== null && currentWordIndex === wordLimit - 1);
      if (isFinalWord && newInput.length === activeWord.length) {
        const elapsed = (Date.now() - (startTime || Date.now())) / 1000;
        finishSession(elapsed);
      }
    }
  };

  // CSS mappings for font-size control
  const fontSizeClasses = {
    sm: 'text-lg leading-relaxed',
    md: 'text-xl md:text-2xl leading-loose',
    lg: 'text-2xl md:text-3xl leading-loose',
    xl: 'text-3xl md:text-4xl leading-loose',
  };

  const fontStyle = settings.fontFamily === 'mono' ? 'font-mono' : 'font-sans';

  // Render a specific word's letter stack with states
  const renderWord = (wordIdx: number) => {
    const word = originalWords[wordIdx];
    const typed = typedWords[wordIdx] || '';
    const isActive = wordIdx === currentWordIndex;

    const letterSpans: React.ReactNode[] = [];

    // Render typed letters or original letters
    const maxLen = Math.max(word.length, typed.length);

    for (let i = 0; i < maxLen; i++) {
      const origChar = word[i];
      const typedChar = typed[i];
      
      let stateClass = 'text-slate-500/60'; // Untyped
      let isExtra = i >= word.length;
      let isSkipped = typedChar === undefined && !isActive && wordIdx < currentWordIndex;

      if (isActive && i === typed.length) {
        // Active cursor location
        stateClass = 'text-slate-200 border-l-2 border-blue-400 relative active-caret';
      } else if (typedChar !== undefined) {
        if (isExtra) {
          stateClass = 'text-rose-700 bg-rose-950/20 px-0.5 rounded'; // Extra
        } else if (typedChar === origChar) {
          stateClass = 'text-emerald-400'; // Correct
        } else {
          stateClass = 'text-rose-500 border-b border-rose-500/80'; // Incorrect
        }
      } else if (isSkipped) {
        stateClass = 'text-amber-500/50'; // Skipped
      }

      // Cursor Styles Rendering
      const isCursor = isActive && i === typed.length;
      const cursorEffect = isCursor ? {
        blinking: 'animate-[pulse_1s_infinite] bg-blue-500/40 px-0.5 rounded',
        underscore: 'border-b-2 border-blue-400 active-caret',
        neon: 'border-l-2 border-emerald-400 drop-shadow-[0_0_5px_#10B981] animate-pulse',
        hidden: '',
      }[settings.activeCursorStyle || 'blinking'] : '';

      letterSpans.push(
        <span
          key={i}
          className={`transition-colors duration-100 ${stateClass} ${cursorEffect} select-none`}
        >
          {origChar || typedChar}
        </span>
      );
    }

    // Handle space rendering after word
    const isWordError = typed.length > 0 && typed !== word && wordIdx < currentWordIndex;

    return (
      <span
        key={wordIdx}
        className={`inline-block mr-4 py-1 rounded transition-all duration-200 ${
          isActive ? 'bg-slate-800/20 px-1 border-b border-slate-700/50' : 'px-1'
        } ${isWordError ? 'border-b-2 border-dashed border-rose-600/40' : ''}`}
      >
        {letterSpans}
      </span>
    );
  };

  const elapsedSec = startTime ? (Date.now() - startTime) / 1000 : 0;
  const liveWpm = calculateLiveWpm(elapsedSec);
  const liveAccuracy = calculateLiveAccuracy();

  return (
    <div
      ref={containerRef}
      onClick={handleContainerClick}
      className="w-full relative py-6 select-none cursor-text focus-within:outline-none"
      id="typing-container-pane"
    >
      {/* Hidden system inputs */}
      <input
        ref={inputRef}
        type="text"
        className="opacity-0 absolute top-0 left-0 w-0 h-0 pointer-events-none"
        value={currentInput}
        onChange={() => {}} // Controlled by onKeyDown
        onKeyDown={handleKeyDown}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
      />

      {/* Live HUD - Hidden in Zen Mode */}
      {!settings.zenMode && (
        <div className="flex justify-between items-center bg-slate-900/40 backdrop-blur border border-slate-800/80 px-5 py-3 rounded-xl mb-6 font-mono text-sm shadow">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Speed</span>
              <span className="text-lg font-bold text-blue-400">{liveWpm} <span className="text-xs text-slate-500 font-normal">WPM</span></span>
            </div>
            <div className="flex flex-col border-l border-slate-800 pl-6">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Accuracy</span>
              <span className="text-lg font-bold text-emerald-400">{liveAccuracy}%</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {durationLimitSeconds !== null ? (
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Time Left</span>
                <span className="text-lg font-bold text-amber-400">{timeLeft}s</span>
              </div>
            ) : (
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Progress</span>
                <span className="text-lg font-bold text-amber-400">
                  {currentWordIndex + 1} / {wordLimit || originalWords.length}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Blurry focus instruction sheet overlay */}
      <div className="group relative rounded-2xl bg-slate-950/40 border border-slate-800/80 p-6 md:p-8 min-h-[160px] md:min-h-[200px] flex flex-wrap content-start items-center overflow-hidden">
        {/* Blind mode layout alert indicator */}
        {settings.blindMode && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-0.5 rounded bg-purple-950/40 border border-purple-500/20 text-[10px] text-purple-300 font-mono tracking-wider">
            👁 Blind Mode Active
          </div>
        )}

        {/* Typing Word Wrap Canvas */}
        <div className={`w-full ${fontSizeClasses[settings.fontSize]} ${fontStyle} text-slate-400 flex flex-wrap outline-none`}>
          {originalWords.map((_, idx) => {
            if (wordLimit !== null && idx >= wordLimit) return null;
            return renderWord(idx);
          })}
        </div>

        {/* Failed Banner Overlay for Hardcore Sudden Death */}
        {isFailed && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-4">
            <span className="text-rose-500 text-5xl font-extrabold uppercase tracking-widest animate-bounce mb-3">SUDDEN DEATH FAILED</span>
            <p className="text-slate-400 text-sm max-w-md">Hardcore mode active. You made a mistake and triggered instant failure. Press space or click below to restart.</p>
            <button
              onClick={() => {
                setIsFailed(false);
                setStartTime(null);
                setCurrentWordIndex(0);
                setCurrentInput('');
                setTypedWords(new Array(originalWords.length).fill(''));
              }}
              className="mt-4 px-6 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all"
            >
              Restart Practice
            </button>
          </div>
        )}

        {/* Press to Focus prompt */}
        <div className="absolute inset-x-0 bottom-2 flex justify-center pointer-events-none opacity-0 group-focus-within:opacity-0 hover:opacity-100 transition-opacity duration-300">
          <span className="bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-xs text-slate-400">
            Click here to capture focus and type
          </span>
        </div>
      </div>
    </div>
  );
}
