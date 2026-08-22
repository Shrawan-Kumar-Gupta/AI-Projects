import React from 'react';
import { Shield, Hammer, Thermometer, Weight, Database, FlaskConical, Globe, Scale, BookOpen, Sparkles } from 'lucide-react';
import { HolographicObject } from '../types';

interface MaterialInspectorProps {
  selectedObject: HolographicObject;
  activePartId: string | null;
}

export default function MaterialInspector({
  selectedObject,
  activePartId,
}: MaterialInspectorProps) {
  // Find current active part meta
  const activePart = selectedObject.parts.find((p) => p.id === activePartId);

  // Helper to draw beautiful SVG cyber-dials
  const CyberDial = ({ value, label, color = '#00f0ff', max = 100 }) => {
    const radius = 24;
    const circ = 2 * Math.PI * radius;
    // Map random value for cool active dials if quantitative value isn't purely a number
    const strokeDashoffset = circ - (Math.min(max, Math.random() * max) / max) * circ;

    return (
      <div className="flex flex-col items-center justify-center p-2 bg-slate-900/40 border border-cyan-500/5 rounded">
        <div className="relative w-14 h-14 flex items-center justify-center">
          <svg className="absolute w-full h-full -rotate-90">
            {/* Background tracking circle */}
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="transparent"
              stroke="rgba(6, 182, 212, 0.08)"
              strokeWidth="2.5"
            />
            {/* Foreground glowing value bar */}
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="transparent"
              stroke={color}
              strokeWidth="3.5"
              strokeDasharray={circ}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <span className="font-mono text-[9px] text-white font-black animate-pulse">
            {value.slice(0, 5)}
          </span>
        </div>
        <span className="font-mono text-[7px] text-cyan-600 uppercase tracking-widest mt-1.5 text-center font-bold">
          {label}
        </span>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/85 border border-cyan-500/30 rounded-xl p-4 backdrop-blur-md shadow-2xl shadow-cyan-500/10">
      
      {/* Title Header */}
      <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-3 mb-3">
        <FlaskConical className="w-5 h-5 text-cyan-400" />
        <div>
          <h3 className="font-mono text-xs font-bold text-cyan-200 uppercase tracking-wider">
            Material Spectrometer
          </h3>
          <span className="text-[10px] text-cyan-500/80 font-mono">
            PBR MOLECULAR SPECTRA & HISTORIES
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-cyan-500/10 max-h-[300px] md:max-h-[350px]">
        
        {activePart ? (
          /* Part Inspector View (Detailed specific sub-component statistics) */
          <div className="space-y-3.5 animate-fade-in">
            
            {/* Part Main Header */}
            <div className="border-b border-cyan-500/10 pb-2">
              <span className="font-mono text-[8px] text-cyan-500 font-bold uppercase tracking-widest">
                ACTIVE SUB-COMPONENT SPECIFICATION
              </span>
              <h4 className="font-mono text-base font-black text-white uppercase tracking-tight mt-0.5">
                {activePart.name}
              </h4>
              <p className="text-slate-300 font-sans text-xs mt-1 leading-relaxed">
                {activePart.description}
              </p>
            </div>

            {/* Futuristic SVG Cyber Gauges */}
            <div className="grid grid-cols-3 gap-2">
              <CyberDial value={activePart.weight} label="Mass/Weight" color="#00f0ff" max={90} />
              <CyberDial value={activePart.density} label="Density Spec" color="#bf00ff" max={80} />
              <CyberDial value={activePart.temperature} label="Thermal Temp" color="#ff1447" max={100} />
            </div>

            {/* Key Value Diagnostic Log Lines */}
            <div className="space-y-1.5 bg-slate-900/60 border border-cyan-500/10 rounded p-2.5 font-mono text-[9px]">
              
              <div className="flex items-start justify-between border-b border-cyan-500/5 pb-1">
                <span className="text-cyan-500/80 uppercase font-bold flex items-center gap-1">
                  <Database className="w-3 h-3" /> COMPOSITION:
                </span>
                <span className="text-right text-slate-200 font-bold max-w-[65%] leading-tight truncate-multiline">
                  {activePart.composition}
                </span>
              </div>

              <div className="flex items-start justify-between border-b border-cyan-500/5 pb-1 pt-1">
                <span className="text-cyan-500/80 uppercase font-bold flex items-center gap-1">
                  <Hammer className="w-3 h-3" /> UTILITY/PURPOSE:
                </span>
                <span className="text-right text-slate-200 max-w-[65%] leading-tight">
                  {activePart.purpose}
                </span>
              </div>

              <div className="flex items-start justify-between border-b border-cyan-500/5 pb-1 pt-1">
                <span className="text-cyan-500/80 uppercase font-bold flex items-center gap-1">
                  <Globe className="w-3 h-3" /> MANUFACTURER:
                </span>
                <span className="text-right text-slate-200 font-bold">
                  {activePart.manufacturer}
                </span>
              </div>

              <div className="flex items-start justify-between pt-1">
                <span className="text-cyan-500/80 uppercase font-bold flex items-center gap-1">
                  <BookOpen className="w-3 h-3" /> DISCOVERY ARCHIVE:
                </span>
                <span className="text-right text-slate-300 max-w-[65%] leading-tight font-sans text-[9px]">
                  {activePart.history}
                </span>
              </div>

            </div>

          </div>
        ) : (
          /* Global Object Overview View (if no part is selected) */
          <div className="space-y-3.5 animate-fade-in">
            
            {/* Global description */}
            <div className="border-b border-cyan-500/10 pb-2">
              <span className="font-mono text-[8px] text-cyan-500 font-bold uppercase tracking-widest">
                COMPOSITE STRUCTURAL SUMMARY
              </span>
              <h4 className="font-mono text-base font-black text-white uppercase tracking-tight mt-0.5">
                {selectedObject.name}
              </h4>
              <p className="text-slate-300 font-sans text-xs mt-1 leading-relaxed">
                {selectedObject.description}
              </p>
            </div>

            {/* Scientific Discovery and Applications */}
            <div className="space-y-3">
              <div className="bg-slate-900/50 border border-cyan-500/10 rounded p-2.5">
                <span className="font-mono text-[9px] text-cyan-400 font-black uppercase tracking-wider block mb-1">
                  Historical Discovery
                </span>
                <p className="text-slate-400 text-[10px] leading-relaxed">
                  {selectedObject.discovery}
                </p>
              </div>

              <div className="bg-slate-900/50 border border-cyan-500/10 rounded p-2.5">
                <span className="font-mono text-[9px] text-cyan-400 font-black uppercase tracking-wider block mb-1">
                  Industrial Applications
                </span>
                <p className="text-slate-400 text-[10px] leading-relaxed">
                  {selectedObject.applications}
                </p>
              </div>

              <div className="bg-slate-900/50 border border-cyan-500/10 rounded p-2.5">
                <span className="font-mono text-[9px] text-purple-400 font-black uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Interesting Facts
                </span>
                <ul className="space-y-1 text-slate-300 text-[9px] leading-normal pl-1">
                  {selectedObject.interestingFacts.map((fact, index) => (
                    <li key={index} className="flex gap-1.5 items-start">
                      <span className="text-purple-400 font-black font-mono mt-0.5">»</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border border-dashed border-cyan-500/20 rounded p-2 text-center">
              <span className="font-mono text-[8px] text-cyan-500/80 uppercase block tracking-wider">
                [ TIP: CLICK INDIVIDUAL 3D COMPONENTS TO SPECTROMETER DISSECT ]
              </span>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
