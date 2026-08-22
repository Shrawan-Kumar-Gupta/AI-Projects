import React, { useRef, useEffect } from 'react';
import { useGestureStore } from '../../stores/useGestureStore';
import { GESTURE_INFO_LIST } from '../../constants/gestures';
import { Camera, Zap, AlertTriangle, ShieldAlert, RefreshCw, Terminal, CheckCircle2 } from 'lucide-react';
import { useWebcam } from '../../hooks/useWebcam';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16], // Ring
  [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [5, 9], [9, 13], [13, 17]             // Palm base
];

export const GestureOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const {
    currentGesture,
    confidence,
    status,
    fps,
    detectionFps,
    isHandDetected,
    rawLandmarks,
    cameraPipelineStage,
    cameraErrorCode,
    cameraErrorMessage,
    debugMetrics
  } = useGestureStore();

  const { startWebcam } = useWebcam();
  const gestureInfo = GESTURE_INFO_LIST[currentGesture] || GESTURE_INFO_LIST.none;

  // Draw 21-Landmark Hand Skeleton Overlay on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (rawLandmarks && rawLandmarks.length >= 21) {
      const w = canvas.width;
      const h = canvas.height;

      // Draw Bones / Connections
      ctx.strokeStyle = status === 'green' ? '#00f0ff' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = status === 'green' ? '#00f0ff' : '#f59e0b';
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

      // Draw 21 Joint Dots
      rawLandmarks.forEach((pt, index) => {
        const x = pt.x * w;
        const y = pt.y * h;

        ctx.fillStyle = index === 4 || index === 8 || index === 12 || index === 16 || index === 20
          ? '#fbbf24' // Fingertips amber
          : '#34d399'; // Joints emerald

        ctx.beginPath();
        ctx.arc(x, y, index === 0 ? 5 : 3.5, 0, 2 * Math.PI);
        ctx.fill();
      });

      ctx.shadowBlur = 0; // reset
    }
  }, [rawLandmarks, status]);

  const handleRetryCamera = () => {
    const videoEl = document.getElementById('persistent-webcam-video') as HTMLVideoElement | null;
    if (videoEl) {
      startWebcam(videoEl);
    }
  };

  const getStageDisplayLabel = () => {
    switch (cameraPipelineStage) {
      case 'unrequested': return 'Initializing Camera...';
      case 'checking_support': return 'Checking Browser...';
      case 'requesting_permission': return 'Requesting Camera Permission...';
      case 'connecting_camera': return 'Opening Camera Stream...';
      case 'loading_model': return 'Loading MediaPipe Model...';
      case 'camera_ready': return 'Camera Ready - Show Hand';
      case 'detecting_hand': return 'Detecting Hand...';
      case 'tracking_hand': return 'Tracking Hand Active';
      case 'permission_denied': return 'Camera Permission Denied';
      case 'error': return cameraErrorCode || 'Camera Error';
      default: return 'Initializing...';
    }
  };

  return (
    <div id="gesture-overlay-widget" className="absolute top-4 left-4 z-40 bg-slate-900/90 backdrop-blur-xl border border-cyan-500/40 rounded-2xl p-3.5 shadow-[0_0_30px_rgba(6,182,212,0.2)] w-72 text-white select-none">
      {/* Top Bar Header */}
      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="text-xs font-bold tracking-wider uppercase text-slate-200">GESTURE CAM</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-mono">{fps} FPS</span>
          <button
            onClick={() => {
              useGestureStore.setState((state) => ({
                debugMetrics: { ...state.debugMetrics, showDebugOverlay: !state.debugMetrics.showDebugOverlay }
              }));
            }}
            title="Toggle Developer Diagnostics (F2)"
            className="p-1 hover:bg-slate-800 rounded-lg text-cyan-400 hover:text-white cursor-pointer transition-all"
          >
            <Terminal className="w-3.5 h-3.5" />
          </button>
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              isHandDetected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' :
              cameraPipelineStage === 'camera_ready' || cameraPipelineStage === 'detecting_hand' ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]' :
              'bg-red-500 shadow-[0_0_8px_#f87171]'
            }`}
          />
        </div>
      </div>

      {/* Camera Live Canvas View Box */}
      <div className="relative w-full h-40 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
        {/* Canvas for 21 Landmarks Overlay */}
        <canvas
          ref={canvasRef}
          width={280}
          height={160}
          className="absolute inset-0 z-10 w-full h-full pointer-events-none transform -scale-x-100"
        />

        {/* Live Stage Status / Error Overlay */}
        {(!isHandDetected || cameraPipelineStage !== 'tracking_hand') && (
          <div className="absolute inset-0 z-20 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center">
            {cameraPipelineStage === 'requesting_permission' || cameraPipelineStage === 'connecting_camera' || cameraPipelineStage === 'loading_model' ? (
              <div className="space-y-2">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{getStageDisplayLabel()}</div>
                <div className="text-[10px] text-slate-400">Hold hand in front of lens</div>
              </div>
            ) : cameraPipelineStage === 'permission_denied' || cameraPipelineStage === 'error' ? (
              <div className="space-y-2 w-full">
                <ShieldAlert className="w-6 h-6 text-red-400 mx-auto" />
                <div className="text-xs font-bold text-red-400 uppercase tracking-wider">{getStageDisplayLabel()}</div>
                <p className="text-[10px] text-slate-300 leading-tight line-clamp-2">{cameraErrorMessage || 'Camera access failed.'}</p>
                <button
                  onClick={handleRetryCamera}
                  className="mt-1 w-full p-2 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 text-white rounded-lg font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Retry Camera
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                <AlertTriangle className="w-6 h-6 text-amber-400 mx-auto" />
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">{getStageDisplayLabel()}</div>
                <div className="text-[10px] text-slate-400">Show open palm or hand in view</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Command Badge */}
      <div className="mt-3 bg-slate-950/90 rounded-xl p-3 border border-cyan-500/20 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Active Command</div>
          <div className="text-sm font-black text-white flex items-center gap-1.5 mt-0.5">
            <Zap className="w-4 h-4 text-amber-400" />
            {gestureInfo.name}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-mono text-slate-400">Confidence</div>
          <div className="text-xs font-mono font-bold text-emerald-400">
            {Math.round(confidence * 100)}%
          </div>
        </div>
      </div>
    </div>
  );
};
