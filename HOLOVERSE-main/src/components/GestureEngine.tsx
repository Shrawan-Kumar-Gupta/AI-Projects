import React, { useState } from 'react';
import { Hand, ZoomIn, ZoomOut, RotateCw, RefreshCw, Layers, Shield, Sparkles, Move, Camera } from 'lucide-react';

interface GestureEngineProps {
  onGestureChange: (state: {
    handX: number;
    handY: number;
    handZ: number;
    isPinching: boolean;
    isGrabbing: boolean;
    gestureName: string;
  }) => void;
  activeGestureName: string;
}

export default function GestureEngine({
  onGestureChange,
  activeGestureName,
}: GestureEngineProps) {
  const [padState, setPadState] = useState({
    x: 0,
    y: 0,
    z: 0.5,
    isMouseDown: false,
  });

  const [activePreset, setActivePreset] = useState<string>('open_hand');

  const presets = [
    { id: 'open_hand', name: 'Open Hand (Rotate)', desc: 'Grab or slide pad to smoothly rotate the 3D hologram.', icon: <Hand className="w-4 h-4 text-cyan-400" /> },
    { id: 'pinch_zoom', name: 'Two Hands (Zoom)', desc: 'Slide the Z-depth slider to zoom into cellular matrices.', icon: <ZoomIn className="w-4 h-4 text-purple-400" /> },
    { id: 'closed_fist', name: 'Closed Fist (Freeze)', desc: 'Stops and locks all rotational velocities.', icon: <Shield className="w-4 h-4 text-emerald-400" /> },
    { id: 'index_pointer', name: 'Laser Pointer', desc: 'Projects a tracking crimson laser guide to focus parts.', icon: <Sparkles className="w-4 h-4 text-red-500" /> },
    { id: 'palm_push', name: 'Palm Push (Explode)', desc: 'Disassembles outer layers to expose inner layers.', icon: <Layers className="w-4 h-4 text-amber-500" /> },
    { id: 'palm_pull', name: 'Palm Pull (Assemble)', desc: 'Reassembles separate parts into complete models.', icon: <RefreshCw className="w-4 h-4 text-blue-400" /> },
    { id: 'thumbs_up', name: 'Thumbs Up (Reset)', desc: 'Recalibrates HUD coordinate grids.', icon: <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" /> },
    { id: 'peace_sign', name: 'Peace Sign (Snapshot)', desc: 'Triggers a high resolution PNG diagnostics photo.', icon: <Camera className="w-4 h-4 text-pink-400" /> },
  ];

  const triggerPreset = (id: string) => {
    setActivePreset(id);
    
    // Fire event to parent state
    let isPinching = false;
    let isGrabbing = false;

    if (id === 'open_hand') {
      isGrabbing = true;
    }
    if (id === 'pinch_zoom') {
      isPinching = true;
    }

    onGestureChange({
      handX: padState.x,
      handY: padState.y,
      handZ: padState.z,
      isPinching,
      isGrabbing,
      gestureName: id,
    });
  };

  // Drag on interactive trackpad maps hand cursor position
  const handlePadMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 to 1
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1); // -1 to 1

    const newState = {
      ...padState,
      x,
      y,
    };

    setPadState(newState);

    let isPinching = activePreset === 'pinch_zoom';
    let isGrabbing = activePreset === 'open_hand' || padState.isMouseDown;

    onGestureChange({
      handX: x,
      handY: y,
      handZ: padState.z,
      isPinching,
      isGrabbing,
      gestureName: activePreset,
    });
  };

  const handleDepthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const z = parseFloat(e.target.value);
    setPadState(prev => ({ ...prev, z }));

    let isPinching = activePreset === 'pinch_zoom' || true;
    onGestureChange({
      handX: padState.x,
      handY: padState.y,
      handZ: z,
      isPinching,
      isGrabbing: activePreset === 'open_hand',
      gestureName: activePreset,
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4 backdrop-blur-md shadow-2xl shadow-cyan-500/10">
      <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-3 mb-3">
        <Hand className="w-5 h-5 text-cyan-400" />
        <div>
          <h3 className="font-mono text-xs font-bold text-cyan-200 uppercase tracking-wider">
            Kinetic Gesture Controller
          </h3>
          <span className="text-[10px] text-cyan-500/80 font-mono">
            WEBCAM CV INTERACTIVE SIMULATOR
          </span>
        </div>
      </div>

      {/* Preset gestures bar */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {presets.map((p) => (
          <button
            key={p.id}
            onClick={() => triggerPreset(p.id)}
            className={`flex items-center gap-2 p-2 rounded border text-left transition-all duration-200 ${
              activePreset === p.id || activeGestureName === p.id
                ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-md shadow-cyan-500/25'
                : 'bg-slate-900/60 border-cyan-500/10 text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-300'
            }`}
          >
            {p.icon}
            <span className="font-mono text-[10px] font-bold tracking-tight">{p.name}</span>
          </button>
        ))}
      </div>

      {/* Interactive 3D holographic hand trackpad */}
      <div className="flex-1 flex flex-col justify-between gap-3">
        
        {/* Trackpad area */}
        <div
          onMouseMove={handlePadMove}
          onMouseDown={() => setPadState(p => ({ ...p, isMouseDown: true }))}
          onMouseUp={() => setPadState(p => ({ ...p, isMouseDown: false }))}
          onMouseLeave={() => setPadState(p => ({ ...p, isMouseDown: false }))}
          className="relative flex-1 bg-cyan-950/20 border border-cyan-500/20 rounded-lg overflow-hidden cursor-none flex items-center justify-center group"
          style={{ minHeight: '130px' }}
        >
          {/* Grid lines overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:16px_16px]" />

          {/* Calibrating radar overlay */}
          <div className="absolute w-36 h-36 rounded-full border border-dashed border-cyan-500/10 animate-spin" style={{ animationDuration: '20s' }} />

          {/* Interactive hand cursor representation */}
          <div
            className="absolute pointer-events-none flex flex-col items-center justify-center transition-transform duration-75"
            style={{
              left: `${((padState.x + 1) / 2) * 100}%`,
              top: `${((-padState.y + 1) / 2) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* Hand skeletal lines representation */}
            <div className="relative w-8 h-8 flex items-center justify-center">
              <span className="absolute w-8 h-8 rounded-full border border-cyan-400 animate-ping" />
              <div className="w-3 h-3 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50" />
              {/* Skeletal hand joints representation */}
              <div className="absolute w-px h-6 bg-cyan-400/40 -top-4 left-4" />
              <div className="absolute w-px h-4 bg-cyan-400/30 -top-2 left-1 -rotate-45" />
              <div className="absolute w-px h-4 bg-cyan-400/30 -top-2 left-7 rotate-45" />
            </div>
            <span className="font-mono text-[8px] text-cyan-300 bg-slate-900/80 px-1 py-0.5 rounded border border-cyan-400/20 mt-1 uppercase">
              ACTUATOR_COORD
            </span>
          </div>

          <div className="absolute bottom-2 text-center pointer-events-none">
            <span className="font-mono text-[9px] text-cyan-600 uppercase tracking-widest block font-bold">
              [ SLIDE CURSOR TO SIMULATE KINETIC HAND DRAG ]
            </span>
          </div>
        </div>

        {/* Z Depth distance slide control (representing two hands separating!) */}
        <div className="bg-slate-900/60 border border-cyan-500/10 rounded-lg p-2.5">
          <div className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-1 font-mono text-[9px] text-cyan-400 font-bold uppercase">
              <Move className="w-3 h-3 text-cyan-400" />
              Z-Depth (Hand Proximity Zoom)
            </div>
            <span className="font-mono text-[10px] text-cyan-300 font-black">
              {Math.round(padState.z * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1.5"
            step="0.01"
            value={padState.z}
            onChange={handleDepthChange}
            className="w-full accent-cyan-400 cursor-pointer h-1 bg-cyan-950 rounded-lg appearance-none"
          />
          <div className="flex justify-between font-mono text-[8px] text-cyan-600/70 mt-1 uppercase">
            <span>Close (Zoom Out)</span>
            <span>Distant (Zoom In)</span>
          </div>
        </div>

      </div>
    </div>
  );
}
