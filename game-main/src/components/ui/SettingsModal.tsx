import React from 'react';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useGestureStore } from '../../stores/useGestureStore';
import { useWebcam } from '../../hooks/useWebcam';
import { soundEngine } from '../../services/audio/soundEngine';
import { ArrowLeft, Volume2, Monitor, Sliders, Camera, Terminal, RefreshCw, Check } from 'lucide-react';

interface SettingsModalProps {
  onBack: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onBack }) => {
  const {
    masterVolume,
    graphicsPreset,
    gestureSensitivity,
    cameraFov,
    showDebugOverlay,
    updateSettings
  } = useSettingsStore();

  const {
    availableCameraDevices,
    selectedCameraDeviceId,
    cameraPipelineStage,
    cameraErrorMessage
  } = useGestureStore();

  const { switchCameraDevice, refreshDevices, startWebcam } = useWebcam();

  const handleDeviceChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDeviceId = e.target.value;
    const videoEl = document.getElementById('persistent-webcam-video') as HTMLVideoElement | null;
    soundEngine.playUiClick();
    if (videoEl && newDeviceId) {
      await switchCameraDevice(videoEl, newDeviceId);
    }
  };

  const handleReconnect = async () => {
    soundEngine.playUiClick();
    await refreshDevices();
    const videoEl = document.getElementById('persistent-webcam-video') as HTMLVideoElement | null;
    if (videoEl) {
      await startWebcam(videoEl, selectedCameraDeviceId);
    }
  };

  return (
    <div id="settings-modal" className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col justify-between p-8 text-white overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <button
          onClick={() => {
            soundEngine.playUiClick();
            onBack();
          }}
          className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-cyan-500/50 p-3 px-5 rounded-2xl cursor-pointer text-xs font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          Back
        </button>
        <h2 className="text-xl font-black italic uppercase tracking-wider text-cyan-400 font-mono">Game & Camera Settings</h2>
        <div className="w-24" />
      </div>

      <div className="max-w-2xl mx-auto w-full space-y-6 my-auto bg-slate-900/80 border border-slate-800 rounded-3xl p-8 backdrop-blur-md overflow-y-auto max-h-[80vh]">
        {/* Camera Device Selection */}
        <div className="bg-slate-950/80 p-5 rounded-2xl border border-cyan-500/30">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Camera className="w-4 h-4" /> Camera Device Selection
            </span>
            <span className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full font-bold ${
              cameraPipelineStage === 'tracking_hand' || cameraPipelineStage === 'camera_ready'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
            }`}>
              {cameraPipelineStage}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedCameraDeviceId || ''}
              onChange={handleDeviceChange}
              className="flex-1 bg-slate-900 border border-slate-800 focus:border-cyan-400 rounded-xl p-3 text-xs text-slate-200 font-mono outline-none cursor-pointer"
            >
              {availableCameraDevices.length === 0 ? (
                <option value="">Default Webcam Device</option>
              ) : (
                availableCameraDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${device.deviceId.substring(0, 8)}`}
                  </option>
                ))
              )}
            </select>

            <button
              onClick={handleReconnect}
              className="p-3 px-5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl font-bold uppercase text-xs tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20 transition-all shrink-0"
            >
              <RefreshCw className="w-4 h-4" /> Reconnect
            </button>
          </div>

          {cameraErrorMessage && (
            <div className="mt-3 text-xs text-red-400 font-medium leading-relaxed bg-red-500/10 p-2.5 rounded-xl border border-red-500/30">
              ⚠️ {cameraErrorMessage}
            </div>
          )}
        </div>

        {/* Developer Debug Overlay Toggle */}
        <div className="flex items-center justify-between bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
          <div>
            <div className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" /> Developer Debug Diagnostics Panel
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Displays real-time FPS, resolution, MediaPipe latency, 21 hand landmarks & camera state. (Shortcut: F2)
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playUiClick();
              const nextVal = !showDebugOverlay;
              updateSettings({ showDebugOverlay: nextVal });
              useGestureStore.setState((state) => ({
                debugMetrics: { ...state.debugMetrics, showDebugOverlay: nextVal }
              }));
            }}
            className={`p-2.5 px-5 rounded-xl text-xs font-bold uppercase border cursor-pointer transition-all ${
              showDebugOverlay
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-lg'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
          >
            {showDebugOverlay ? 'ENABLED' : 'DISABLED'}
          </button>
        </div>

        {/* Audio Volume */}
        <div>
          <div className="flex items-center justify-between text-sm font-bold uppercase tracking-wider text-slate-300 mb-2">
            <span className="flex items-center gap-2 text-cyan-400">
              <Volume2 className="w-4 h-4" /> Master Volume
            </span>
            <span>{Math.round(masterVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={masterVolume}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              updateSettings({ masterVolume: val });
              soundEngine.setMasterVolume(val);
            }}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* Graphics Preset */}
        <div>
          <div className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-2 text-cyan-400">
            <Monitor className="w-4 h-4" /> Graphics Quality Preset
          </div>
          <div className="grid grid-cols-4 gap-3">
            {(['low', 'medium', 'high', 'ultra'] as const).map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  soundEngine.playUiClick();
                  updateSettings({ graphicsPreset: preset });
                }}
                className={`p-3 rounded-2xl border text-xs font-bold uppercase cursor-pointer ${
                  graphicsPreset === preset ? 'bg-cyan-500 text-white border-cyan-400 shadow-lg' : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Gesture Sensitivity */}
        <div>
          <div className="flex items-center justify-between text-sm font-bold uppercase tracking-wider text-slate-300 mb-2">
            <span className="flex items-center gap-2 text-cyan-400">
              <Sliders className="w-4 h-4" /> Gesture Steering Sensitivity
            </span>
            <span>{gestureSensitivity.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.5"
            step="0.1"
            value={gestureSensitivity}
            onChange={(e) => updateSettings({ gestureSensitivity: parseFloat(e.target.value) })}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>

        {/* Camera FOV */}
        <div>
          <div className="flex items-center justify-between text-sm font-bold uppercase tracking-wider text-slate-300 mb-2">
            <span className="flex items-center gap-2 text-cyan-400">Camera FOV</span>
            <span>{cameraFov}°</span>
          </div>
          <input
            type="range"
            min="50"
            max="90"
            step="1"
            value={cameraFov}
            onChange={(e) => updateSettings({ cameraFov: parseInt(e.target.value) })}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
