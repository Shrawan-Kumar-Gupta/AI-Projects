import React, { useEffect } from 'react';
import { useGestureStore } from '../../stores/useGestureStore';
import { Terminal, Activity, Video, Cpu, Sparkles, X, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';
import { useWebcam } from '../../hooks/useWebcam';

interface DebugOverlayProps {
  onClose?: () => void;
}

export const DebugOverlay: React.FC<DebugOverlayProps> = ({ onClose }) => {
  const {
    cameraPipelineStage,
    cameraErrorCode,
    cameraErrorMessage,
    currentGesture,
    confidence,
    steeringValue,
    isHandDetected,
    fps,
    detectionFps,
    debugMetrics,
    rawLandmarks
  } = useGestureStore();

  const { startWebcam } = useWebcam();

  // Keyboard shortcut toggle handler (F2)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        useGestureStore.setState((state) => ({
          debugMetrics: { ...state.debugMetrics, showDebugOverlay: !state.debugMetrics.showDebugOverlay }
        }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleRetryCamera = () => {
    const videoEl = document.getElementById('persistent-webcam-video') as HTMLVideoElement | null;
    if (videoEl) {
      startWebcam(videoEl);
    }
  };

  const getReadyStateText = (state: number) => {
    switch (state) {
      case 0: return '0: HAVE_NOTHING';
      case 1: return '1: HAVE_METADATA';
      case 2: return '2: HAVE_CURRENT_DATA';
      case 3: return '3: HAVE_FUTURE_DATA';
      case 4: return '4: HAVE_ENOUGH_DATA';
      default: return `${state}`;
    }
  };

  return (
    <div id="debug-overlay-panel" className="fixed top-4 right-4 z-50 bg-slate-950/95 border border-cyan-500/50 rounded-2xl p-4 shadow-[0_0_40px_rgba(6,182,212,0.3)] w-96 text-xs font-mono text-slate-200 backdrop-blur-2xl select-text">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="font-bold uppercase tracking-wider text-cyan-400 text-sm">DEVELOPER DIAGNOSTICS</span>
        </div>
        <button
          onClick={() => {
            if (onClose) onClose();
            useGestureStore.setState((state) => ({
              debugMetrics: { ...state.debugMetrics, showDebugOverlay: false }
            }));
          }}
          className="p-1 text-slate-400 hover:text-white cursor-pointer rounded-lg hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="space-y-2.5">
        {/* Stage Status */}
        <div className="flex items-center justify-between bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
          <span className="text-slate-400">Pipeline Stage:</span>
          <span className={`font-black uppercase px-2 py-0.5 rounded-full text-[10px] ${
            cameraPipelineStage === 'tracking_hand' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
            cameraPipelineStage === 'detecting_hand' || cameraPipelineStage === 'camera_ready' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' :
            cameraPipelineStage === 'error' || cameraPipelineStage === 'permission_denied' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
            'bg-amber-500/20 text-amber-400 border border-amber-500/40'
          }`}>
            {cameraPipelineStage}
          </span>
        </div>

        {/* Camera Device */}
        <div className="flex items-center justify-between bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
          <span className="text-slate-400 flex items-center gap-1">
            <Video className="w-3.5 h-3.5 text-cyan-400" /> Camera Device:
          </span>
          <span className="font-bold text-white truncate max-w-[160px] text-right">
            {debugMetrics.activeCameraLabel}
          </span>
        </div>

        {/* Video Resolution & ReadyState */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Resolution</div>
            <div className="font-bold text-cyan-400">{debugMetrics.videoResolution.width}x{debugMetrics.videoResolution.height}</div>
          </div>
          <div className="bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">ReadyState</div>
            <div className="font-bold text-emerald-400 truncate">{getReadyStateText(debugMetrics.videoReadyState)}</div>
          </div>
        </div>

        {/* FPS Metrics */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Render FPS</div>
            <div className="font-bold text-white flex items-center gap-1">
              <Activity className="w-3 h-3 text-cyan-400" /> {fps} FPS
            </div>
          </div>
          <div className="bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Detection FPS</div>
            <div className="font-bold text-emerald-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" /> {detectionFps} FPS
            </div>
          </div>
        </div>

        {/* MediaPipe Model Status */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Cpu className="w-3 h-3 text-cyan-400" /> MediaPipe
            </div>
            <div className="font-bold text-white">
              {debugMetrics.mediaPipeLoaded ? 'Loaded (OK)' : 'Loading...'}
            </div>
          </div>
          <div className="bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Delegate</div>
            <div className="font-bold text-amber-400">{debugMetrics.mediaPipeDelegate}</div>
          </div>
        </div>

        {/* Hand Detection & Latency */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Detected Hands</div>
            <div className="font-bold text-white">{debugMetrics.detectedHandsCount} Hand (21 pts)</div>
          </div>
          <div className="bg-slate-900/80 p-2 px-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Latency</div>
            <div className="font-bold text-cyan-400">{debugMetrics.detectionLatencyMs} ms</div>
          </div>
        </div>

        {/* Gesture Classification */}
        <div className="bg-slate-900/80 p-2.5 px-3 rounded-xl border border-cyan-500/30">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>ACTIVE GESTURE</span>
            <span className="text-emerald-400 font-bold">{Math.round(confidence * 100)}% CONFIDENCE</span>
          </div>
          <div className="text-sm font-black text-white mt-1 uppercase flex items-center justify-between">
            <span>{currentGesture}</span>
            <span className="text-xs text-cyan-400 font-mono">STEER: {steeringValue.toFixed(2)}</span>
          </div>
        </div>

        {/* Error Callout if any */}
        {cameraErrorCode && (
          <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-3 text-red-300">
            <div className="font-bold uppercase text-[10px] flex items-center gap-1 text-red-400">
              <ShieldAlert className="w-3.5 h-3.5" /> ERROR: {cameraErrorCode}
            </div>
            <div className="text-[11px] mt-1 leading-tight">{cameraErrorMessage}</div>
            <button
              onClick={handleRetryCamera}
              className="mt-2 w-full py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Camera Connection
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
