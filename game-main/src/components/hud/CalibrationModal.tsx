import React, { useState, useEffect, useRef } from 'react';
import { useGestureStore } from '../../stores/useGestureStore';
import { Hand, CheckCircle2, RotateCcw, ArrowRight, Camera, ShieldAlert, RefreshCw } from 'lucide-react';
import { useWebcam } from '../../hooks/useWebcam';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16], // Ring
  [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [5, 9], [9, 13], [13, 17]             // Palm base
];

interface CalibrationModalProps {
  onComplete: () => void;
}

export const CalibrationModal: React.FC<CalibrationModalProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const {
    isHandDetected,
    setCalibration,
    handPosition,
    rawLandmarks,
    cameraPipelineStage,
    cameraErrorMessage
  } = useGestureStore();

  const { startWebcam } = useWebcam();

  const [countdown, setCountdown] = useState(3);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Draw Skeleton on Calibration Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (rawLandmarks && rawLandmarks.length >= 21) {
      const w = canvas.width;
      const h = canvas.height;

      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 8;

      HAND_CONNECTIONS.forEach(([i, j]) => {
        const p1 = rawLandmarks[i];
        const p2 = rawLandmarks[j];
        if (p1 && p2) {
          ctx.beginPath();
          ctx.moveTo(p1.x * w, p1.y * h);
          ctx.lineTo(p2.x * w, p2.y * h);
          ctx.stroke();
        }
      });

      rawLandmarks.forEach((pt, index) => {
        ctx.fillStyle = index === 4 || index === 8 || index === 12 || index === 16 || index === 20 ? '#fbbf24' : '#34d399';
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, index === 0 ? 5 : 3.5, 0, 2 * Math.PI);
        ctx.fill();
      });

      ctx.shadowBlur = 0;
    }
  }, [rawLandmarks]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isCalibrating && countdown > 0) {
      timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    } else if (isCalibrating && countdown === 0) {
      setCalibration({
        wristX: handPosition.x || 0.5,
        wristY: handPosition.y || 0.5,
        wristZ: handPosition.z || 0,
        handScale: 0.12,
        rollAngle: 0
      });
      setIsCalibrating(false);
      setIsDone(true);
    }
    return () => clearTimeout(timer);
  }, [isCalibrating, countdown, handPosition, setCalibration]);

  const handleStartCalibration = () => {
    setCountdown(3);
    setIsCalibrating(true);
    setIsDone(false);
  };

  const handleRetry = () => {
    const videoEl = document.getElementById('persistent-webcam-video') as HTMLVideoElement | null;
    if (videoEl) {
      startWebcam(videoEl);
    }
  };

  return (
    <div id="calibration-screen-modal" className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-md w-full p-6 text-center shadow-[0_0_50px_rgba(6,182,212,0.25)] relative overflow-hidden text-white">
        {/* Glow */}
        <div className="absolute -top-12 -left-12 w-36 h-36 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="w-16 h-16 bg-cyan-500/10 border border-cyan-400/40 rounded-2xl flex items-center justify-center mx-auto mb-4 text-cyan-400">
          <Hand className="w-8 h-8 animate-bounce" />
        </div>

        <h2 className="text-2xl font-black tracking-wider uppercase font-mono">Hand Calibration</h2>
        <p className="text-xs text-slate-300 mt-2 leading-relaxed">
          Hold your open palm still in front of your webcam to calibrate your neutral steering center.
        </p>

        {/* Live Preview Canvas Box */}
        <div className="my-5 relative w-full h-44 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={320}
            height={180}
            className="w-full h-full object-cover transform -scale-x-100"
          />

          {!isHandDetected && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center">
              {cameraPipelineStage === 'error' || cameraPipelineStage === 'permission_denied' ? (
                <div className="space-y-2">
                  <ShieldAlert className="w-6 h-6 text-red-400 mx-auto" />
                  <div className="text-xs font-bold text-red-400 uppercase">{cameraPipelineStage}</div>
                  <p className="text-[10px] text-slate-300">{cameraErrorMessage || 'Camera error'}</p>
                  <button
                    onClick={handleRetry}
                    className="p-2 px-4 bg-red-500 text-white rounded-lg text-xs font-bold uppercase flex items-center gap-1.5 mx-auto cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Retry Camera
                  </button>
                </div>
              ) : (
                <div>
                  <Camera className="w-6 h-6 text-amber-400 mx-auto mb-1 animate-pulse" />
                  <div className="text-xs font-bold text-amber-400 uppercase">Searching for Hand...</div>
                  <div className="text-[10px] text-slate-400 mt-1">Place hand clearly in camera view</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Hand Status Badge */}
        <div className="mb-5 bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Hand Detection:</span>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              isHandDetected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
            }`}
          >
            {isHandDetected ? 'Hand Tracked (21 pts)' : 'Searching...'}
          </span>
        </div>

        {/* Controls */}
        {!isCalibrating && !isDone && (
          <button
            id="start-calibration-btn"
            onClick={handleStartCalibration}
            disabled={!isHandDetected}
            className={`w-full py-3.5 rounded-xl font-bold uppercase tracking-wider text-xs transition-all shadow-lg flex items-center justify-center gap-2 ${
              isHandDetected
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 hover:shadow-cyan-500/30 cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            Start Calibration
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        {isCalibrating && (
          <div className="py-2">
            <div className="text-5xl font-black text-cyan-400 animate-pulse font-mono mb-1">{countdown}</div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Hold Hand Completely Still</div>
          </div>
        )}

        {isDone && (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-xs bg-emerald-500/10 border border-emerald-500/30 rounded-xl py-2.5">
              <CheckCircle2 className="w-4 h-4" />
              Neutral Hand Position Saved!
            </div>
            <button
              id="continue-to-race-btn"
              onClick={onComplete}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-xl font-bold uppercase tracking-wider text-xs shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
            >
              Start Racing Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
