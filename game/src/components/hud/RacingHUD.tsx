import React, { useEffect } from 'react';
import { useGameStore } from '../../stores/useGameStore';
import { formatRaceTime } from '../../utils/formatters';
import { Flame, Trophy, Clock, Flag, Pause, Zap } from 'lucide-react';

interface RacingHUDProps {
  onPause: () => void;
}

export const RacingHUD: React.FC<RacingHUDProps> = ({ onPause }) => {
  const {
    currentSpeedKmh,
    currentRpm,
    currentGear,
    nitroLevel,
    isNitroActive,
    currentLap,
    totalLaps,
    playerPosition,
    raceStartTime,
    bestLapTime,
    isDrifting,
    currentDriftScore,
    driftMultiplier,
    raceStatus,
    countdownValue,
    setCountdown,
    setRaceStatus,
    aiRacers
  } = useGameStore();

  // Countdown timer handler (3 -> 2 -> 1 -> GO -> Racing)
  useEffect(() => {
    if (raceStatus !== 'countdown') return;

    const timer = setInterval(() => {
      const current = useGameStore.getState().countdownValue;
      if (current > 1) {
        setCountdown(current - 1);
      } else if (current === 1) {
        setCountdown(0); // "GO!"
      } else {
        clearInterval(timer);
        setRaceStatus('racing');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [raceStatus, setCountdown, setRaceStatus]);

  const raceTimeSeconds = raceStartTime > 0 ? (Date.now() - raceStartTime) / 1000 : 0;

  return (
    <div id="racing-hud-container" className="absolute inset-0 pointer-events-none z-30 flex flex-col justify-between p-6 select-none">
      {/* 1. Countdown Overlay (100% Transparent so 3D World is fully visible) */}
      {(raceStatus === 'countdown' || (raceStatus === 'racing' && countdownValue === 0 && raceTimeSeconds < 1.5)) && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-50 bg-transparent">
          <div className="text-center animate-bounce drop-shadow-[0_0_50px_rgba(6,182,212,0.9)]">
            <div className="text-9xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-amber-300 to-emerald-400 font-mono">
              {countdownValue > 0 ? countdownValue : 'GO!'}
            </div>
            <div className="text-xs font-black uppercase tracking-[0.3em] text-cyan-300 mt-2 bg-slate-900/80 px-5 py-1.5 rounded-full border border-cyan-500/40 backdrop-blur-md inline-block shadow-lg">
              {countdownValue > 0 ? 'GET READY' : 'RACE STARTED!'}
            </div>
          </div>
        </div>
      )}

      {/* 2. Top Header Bar (Position, Laps, Race Time, Pause Button) */}
      <div className="flex items-start justify-between w-full">
        {/* Left Stats: Position & Laps */}
        <div className="flex items-center gap-3">
          {/* Position Badge */}
          <div className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-3 px-5 shadow-xl backdrop-blur-md flex items-center gap-3">
            <Trophy className="w-6 h-6 text-amber-400" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Position</div>
              <div className="text-2xl font-black italic font-mono text-amber-400">
                {playerPosition}<span className="text-xs font-normal text-slate-300">/4</span>
              </div>
            </div>
          </div>

          {/* Laps Badge */}
          <div className="bg-slate-900/90 border border-cyan-500/40 rounded-2xl p-3 px-5 shadow-xl backdrop-blur-md flex items-center gap-3">
            <Flag className="w-6 h-6 text-cyan-400" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Lap</div>
              <div className="text-2xl font-black italic font-mono text-cyan-400">
                {currentLap}<span className="text-xs font-normal text-slate-300">/{totalLaps}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Timer */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 px-6 shadow-xl backdrop-blur-md flex items-center gap-4">
          <Clock className="w-5 h-5 text-emerald-400" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Time</div>
            <div className="text-xl font-black font-mono text-emerald-400">{formatRaceTime(raceTimeSeconds)}</div>
          </div>
          {bestLapTime !== null && (
            <div className="border-l border-slate-800 pl-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Best Lap</div>
              <div className="text-sm font-bold font-mono text-cyan-400">{formatRaceTime(bestLapTime)}</div>
            </div>
          )}
        </div>

        {/* Right Action: Pause Button */}
        <button
          id="pause-game-btn"
          onClick={onPause}
          className="pointer-events-auto bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 text-white rounded-2xl p-3.5 shadow-xl backdrop-blur-md hover:bg-slate-800 transition-all cursor-pointer"
        >
          <Pause className="w-5 h-5 text-cyan-400" />
        </button>
      </div>

      {/* 3. Center Drift Score Popup */}
      {isDrifting && (
        <div className="self-center bg-slate-900/90 border border-amber-500/60 rounded-2xl px-8 py-3 shadow-[0_0_30px_rgba(245,158,11,0.3)] backdrop-blur-md text-center animate-bounce">
          <div className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center justify-center gap-1.5">
            <Zap className="w-4 h-4 fill-amber-400" />
            DRIFT BONUS x{driftMultiplier}
          </div>
          <div className="text-3xl font-black italic font-mono text-white mt-0.5">
            +{currentDriftScore} PTS
          </div>
        </div>
      )}

      {/* 4. Bottom Speedometer, RPM Arc & Nitro Bar */}
      <div className="flex items-end justify-between w-full">
        {/* Left Minimap Widget */}
        <div className="w-40 h-40 bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-3 shadow-xl backdrop-blur-md relative overflow-hidden flex flex-col items-center justify-center">
          <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-2">Track Minimap</div>
          {/* Circular Minimap Track Visual */}
          <div className="w-24 h-24 rounded-full border-2 border-slate-700 relative flex items-center justify-center">
            {/* Player Indicator */}
            <div className="w-3.5 h-3.5 bg-cyan-400 rounded-full shadow-[0_0_10px_#00f0ff] absolute" />
            {/* AI Indicators */}
            {aiRacers.map((ai, idx) => (
              <div
                key={ai.id}
                className="w-2.5 h-2.5 bg-rose-500 rounded-full absolute"
                style={{
                  transform: `rotate(${idx * 90 + 45}deg) translate(36px)`
                }}
              />
            ))}
          </div>
        </div>

        {/* Center Main Telemetry Unit (Speedometer + RPM + Nitro) */}
        <div className="bg-slate-900/90 border border-cyan-500/40 rounded-3xl p-5 shadow-[0_0_40px_rgba(6,182,212,0.15)] backdrop-blur-md flex items-center gap-6">
          {/* Speed & Gear */}
          <div className="text-center min-w-[120px]">
            <div className="text-5xl font-black italic font-mono text-white tracking-tighter leading-none">
              {currentSpeedKmh}
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-400 mt-1">KM/H</div>
            <div className="mt-2 text-xs font-mono font-extrabold text-slate-300 bg-slate-950/80 px-2.5 py-1 rounded-lg border border-slate-800 inline-block">
              GEAR {currentGear}
            </div>
          </div>

          {/* RPM & Nitro Gauge Bar */}
          <div className="w-48 space-y-3 border-l border-slate-800 pl-6">
            {/* RPM Gauge Bar */}
            <div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                <span>RPM</span>
                <span>{currentRpm}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-75"
                  style={{ width: `${Math.min(100, (currentRpm / 8200) * 100)}%` }}
                />
              </div>
            </div>

            {/* Nitro Boost Bar */}
            <div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                <span className="flex items-center gap-1 text-cyan-400">
                  <Flame className="w-3 h-3 fill-cyan-400" />
                  NITRO
                </span>
                <span className="text-cyan-400 font-mono">{Math.round(nitroLevel)}%</span>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-cyan-500/40 p-0.5">
                <div
                  className={`h-full rounded-full transition-all ${
                    isNitroActive ? 'bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_12px_#00f0ff]' : 'bg-cyan-500'
                  }`}
                  style={{ width: `${nitroLevel}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
