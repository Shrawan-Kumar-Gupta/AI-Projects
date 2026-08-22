import React from 'react';
import { Sliders, Camera, Minimize, Eye, RotateCw, Video, Sun, Image } from 'lucide-react';

interface ControlHUDProps {
  explodedAmount: number;
  onExplodeChange: (v: number) => void;
  isXRayMode: boolean;
  onToggleXRay: () => void;
  xRayOpacity: number;
  onXRayOpacityChange: (v: number) => void;
  isCrossSectionEnabled: boolean;
  onToggleCrossSection: () => void;
  crossSectionSlice: number;
  onCrossSectionSliceChange: (v: number) => void;
  isAutoRotating: boolean;
  onToggleAutoRotate: () => void;
  rotationSpeed: number;
  onRotationSpeedChange: (v: number) => void;
  zoomLevel: number;
  onZoomChange: (v: number) => void;
  // Camera HUD preferences
  isCameraMirrored: boolean;
  onToggleMirror: () => void;
  isBackgroundBlurred: boolean;
  onToggleBlur: () => void;
  cameraBrightness: number;
  onBrightnessChange: (v: number) => void;
  // Output controls
  onScreenshot: () => void;
}

export default function ControlHUD({
  explodedAmount,
  onExplodeChange,
  isXRayMode,
  onToggleXRay,
  xRayOpacity,
  onXRayOpacityChange,
  isCrossSectionEnabled,
  onToggleCrossSection,
  crossSectionSlice,
  onCrossSectionSliceChange,
  isAutoRotating,
  onToggleAutoRotate,
  rotationSpeed,
  onRotationSpeedChange,
  zoomLevel,
  onZoomChange,
  isCameraMirrored,
  onToggleMirror,
  isBackgroundBlurred,
  onToggleBlur,
  cameraBrightness,
  onBrightnessChange,
  onScreenshot,
}: ControlHUDProps) {
  return (
    <div className="flex flex-col h-full bg-slate-950/85 border border-cyan-500/30 rounded-xl p-4 backdrop-blur-md shadow-2xl shadow-cyan-500/10">
      
      {/* Title block */}
      <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-3 mb-3">
        <Sliders className="w-5 h-5 text-cyan-400" />
        <div>
          <h3 className="font-mono text-xs font-bold text-cyan-200 uppercase tracking-wider">
            Spatio-Temporal Matrix Controls
          </h3>
          <span className="text-[10px] text-cyan-500/80 font-mono">
            HUD RENDERING MECHANICS
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-cyan-500/10 max-h-[290px] md:max-h-[350px]">
        
        {/* 1. Exploded Disassembly Slider */}
        <div className="bg-slate-900/40 border border-cyan-500/10 rounded p-2.5">
          <div className="flex justify-between items-center mb-1">
            <span className="font-mono text-[9px] text-cyan-400 font-bold uppercase tracking-wider">
              Explosive Disassembly Matrix
            </span>
            <span className="font-mono text-[9px] text-cyan-300 font-black">
              {Math.round(explodedAmount * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={explodedAmount}
            onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-1 bg-cyan-950 rounded-lg appearance-none"
          />
          <div className="flex justify-between font-mono text-[7px] text-cyan-600/60 mt-1 uppercase">
            <span>assembled</span>
            <span>exploded views</span>
          </div>
        </div>

        {/* 2. Quantum X-Ray Filtration */}
        <div className="bg-slate-900/40 border border-cyan-500/10 rounded p-2.5">
          <div className="flex justify-between items-center mb-2">
            <span className="font-mono text-[9px] text-cyan-400 font-bold uppercase tracking-wider">
              Quantum X-Ray Filter
            </span>
            <button
              onClick={onToggleXRay}
              className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-black tracking-wider transition-all border ${
                isXRayMode
                  ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 shadow shadow-amber-500/25'
                  : 'bg-slate-800 border-slate-700 text-slate-500'
              }`}
            >
              {isXRayMode ? 'ACTIVE' : 'DEACTIVATED'}
            </button>
          </div>
          
          <div className={`transition-opacity duration-300 ${isXRayMode ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
            <div className="flex justify-between items-center mb-1">
              <span className="font-mono text-[8px] text-slate-400 uppercase">Shell Alpha Level</span>
              <span className="font-mono text-[8px] text-amber-300 font-bold">{Math.round(xRayOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.01"
              value={xRayOpacity}
              disabled={!isXRayMode}
              onChange={(e) => onXRayOpacityChange(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer h-1 bg-cyan-950 rounded-lg appearance-none"
            />
          </div>
        </div>

        {/* 3. Cross-Section Geometric Slicing */}
        <div className="bg-slate-900/40 border border-cyan-500/10 rounded p-2.5">
          <div className="flex justify-between items-center mb-2">
            <span className="font-mono text-[9px] text-cyan-400 font-bold uppercase tracking-wider">
              Bilateral Slicing Plane
            </span>
            <button
              onClick={onToggleCrossSection}
              className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-black tracking-wider transition-all border ${
                isCrossSectionEnabled
                  ? 'bg-purple-500/20 border-purple-400 text-purple-300 shadow shadow-purple-500/25'
                  : 'bg-slate-800 border-slate-700 text-slate-500'
              }`}
            >
              {isCrossSectionEnabled ? 'GRID_CUT' : 'DEACTIVATED'}
            </button>
          </div>
          
          <div className={`transition-opacity duration-300 ${isCrossSectionEnabled ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
            <div className="flex justify-between items-center mb-1">
              <span className="font-mono text-[8px] text-slate-400 uppercase">Plane Vector Slice</span>
              <span className="font-mono text-[8px] text-purple-300 font-bold">{Math.round((crossSectionSlice + 1) * 50)}%</span>
            </div>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.01"
              value={crossSectionSlice}
              disabled={!isCrossSectionEnabled}
              onChange={(e) => onCrossSectionSliceChange(parseFloat(e.target.value))}
              className="w-full accent-purple-400 cursor-pointer h-1 bg-cyan-950 rounded-lg appearance-none"
            />
          </div>
        </div>

        {/* 4. Rotation Speed & Azimuth Tuning */}
        <div className="bg-slate-900/40 border border-cyan-500/10 rounded p-2.5">
          <div className="flex justify-between items-center mb-2">
            <span className="font-mono text-[9px] text-cyan-400 font-bold uppercase tracking-wider">
              Rotation Engine Calibration
            </span>
            <button
              onClick={onToggleAutoRotate}
              className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-black tracking-wider transition-all border ${
                isAutoRotating
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-slate-800 border-slate-700 text-slate-500'
              }`}
            >
              {isAutoRotating ? 'AUTO_ROT' : 'STATIC'}
            </button>
          </div>
          
          <div className="space-y-2">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="font-mono text-[8px] text-slate-400 uppercase">Angular Speed</span>
                <span className="font-mono text-[8px] text-cyan-300 font-bold">{Math.round(rotationSpeed * 100)} RAD/S</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.5"
                step="0.01"
                value={rotationSpeed}
                onChange={(e) => onRotationSpeedChange(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1 bg-cyan-950 rounded-lg appearance-none"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="font-mono text-[8px] text-slate-400 uppercase">Lense Zoom Magnifier</span>
                <span className="font-mono text-[8px] text-cyan-300 font-bold">{Math.round(zoomLevel * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.01"
                value={zoomLevel}
                onChange={(e) => onZoomChange(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1 bg-cyan-950 rounded-lg appearance-none"
              />
            </div>
          </div>
        </div>

        {/* 5. Custom Live Camera Tuning */}
        <div className="bg-slate-900/40 border border-cyan-500/10 rounded p-2.5">
          <span className="font-mono text-[9px] text-cyan-400 font-bold uppercase tracking-wider block mb-2.5">
            WebCam Feed Filters
          </span>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              onClick={onToggleMirror}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded border text-[8px] font-mono font-black tracking-widest ${
                isCameraMirrored
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900 border-cyan-500/5 text-slate-500 hover:text-cyan-400'
              }`}
            >
              MIRROR_MODE
            </button>
            <button
              onClick={onToggleBlur}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded border text-[8px] font-mono font-black tracking-widest ${
                isBackgroundBlurred
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900 border-cyan-500/5 text-slate-500 hover:text-cyan-400'
              }`}
            >
              BLUR_BG
            </button>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="font-mono text-[8px] text-slate-400 uppercase">Ambient Light correction</span>
              <span className="font-mono text-[8px] text-cyan-300 font-bold">{Math.round(cameraBrightness * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.5"
              step="0.01"
              value={cameraBrightness}
              onChange={(e) => onBrightnessChange(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1 bg-cyan-950 rounded-lg appearance-none"
            />
          </div>
        </div>

      </div>

      {/* Exporters and Snapshot controllers */}
      <div className="border-t border-cyan-500/20 pt-3 flex gap-2">
        <button
          onClick={onScreenshot}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400 text-cyan-300 hover:text-cyan-100 rounded text-[10px] font-mono font-bold tracking-widest uppercase transition-colors"
        >
          <Camera className="w-3.5 h-3.5 animate-pulse" />
          Capture 4K Snapshot
        </button>
      </div>

    </div>
  );
}
