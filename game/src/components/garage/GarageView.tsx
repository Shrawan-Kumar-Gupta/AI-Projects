import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGarageStore } from '../../stores/useGarageStore';
import { CARS_DATA, PAINT_COLORS, NEON_COLORS } from '../../constants/cars';
import { Car3D } from '../game/Car3D';
import { CarSpecs, CarCustomization } from '../../types/game';
import { soundEngine } from '../../services/audio/soundEngine';
import { ArrowLeft, Lock, Unlock, Palette, Sparkles, Sliders, ShieldCheck, Check } from 'lucide-react';

interface GarageViewProps {
  onBackToMenu: () => void;
}

const GarageShowcase3D: React.FC<{ carSpecs: CarSpecs; customization: CarCustomization }> = ({
  carSpecs,
  customization
}) => {
  return (
    <Canvas camera={{ position: [4, 2, 5], fov: 45 }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 15, 10]} intensity={1.5} castShadow />
      <spotLight position={[-10, 10, -10]} intensity={0.5} />

      {/* Rotating Platform Floor */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[4, 4.2, 0.2, 32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>

      <group position={[0, 0, 0]}>
        <Car3D carSpecs={carSpecs} customization={customization} headlightsOn={true} />
      </group>
    </Canvas>
  );
};

export const GarageView: React.FC<GarageViewProps> = ({ onBackToMenu }) => {
  const {
    selectedCarId,
    unlockedCarIds,
    coins,
    selectCar,
    unlockCar,
    updateCarCustomization,
    getActiveCustomization
  } = useGarageStore();

  const [activeTab, setActiveTab] = useState<'cars' | 'paint' | 'parts' | 'neon'>('cars');

  const activeCarSpecs = CARS_DATA.find((c) => c.id === selectedCarId) || CARS_DATA[0];
  const activeCustomization = getActiveCustomization();
  const isUnlocked = unlockedCarIds.includes(selectedCarId);

  const handleCarSelect = (id: string) => {
    soundEngine.playUiClick();
    selectCar(id);
  };

  const handleUnlock = () => {
    soundEngine.playUiClick();
    unlockCar(selectedCarId, activeCarSpecs.price);
  };

  return (
    <div id="garage-view-container" className="fixed inset-0 z-40 bg-slate-950 flex flex-col justify-between text-white overflow-hidden">
      {/* 3D Stage Canvas */}
      <div className="absolute inset-0 z-0">
        <GarageShowcase3D carSpecs={activeCarSpecs} customization={activeCustomization} />
      </div>

      {/* Top Bar Navigation & Balance */}
      <div className="relative z-10 p-6 flex items-center justify-between bg-gradient-to-b from-slate-950/90 to-transparent">
        <button
          id="garage-back-btn"
          onClick={() => {
            soundEngine.playUiClick();
            onBackToMenu();
          }}
          className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 p-3 px-5 rounded-2xl backdrop-blur-md transition-all cursor-pointer text-sm font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-5 h-5 text-cyan-400" />
          Main Menu
        </button>

        <div className="flex items-center gap-2 bg-slate-900/90 border border-amber-500/40 p-3 px-6 rounded-2xl backdrop-blur-md shadow-lg">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Balance:</span>
          <span className="text-xl font-black font-mono text-amber-400">{coins.toLocaleString()} COINS</span>
        </div>
      </div>

      {/* Bottom Customization Studio Panel */}
      <div className="relative z-10 p-6 bg-slate-900/90 border-t border-slate-800 backdrop-blur-xl max-w-5xl mx-auto w-full rounded-3xl mb-6 shadow-2xl">
        {/* Tab Headers */}
        <div className="flex items-center justify-center gap-3 mb-6 border-b border-slate-800 pb-4">
          {[
            { id: 'cars', label: 'Select Car', icon: ShieldCheck },
            { id: 'paint', label: 'Paint & Livery', icon: Palette },
            { id: 'parts', label: 'Spoilers & Body', icon: Sliders },
            { id: 'neon', label: 'Underglow & Lights', icon: Sparkles }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveTab(tab.id as typeof activeTab);
                }}
                className={`flex items-center gap-2 p-3 px-6 rounded-xl font-bold uppercase text-xs tracking-wider transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                    : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content: Cars Selector */}
        {activeTab === 'cars' && (
          <div className="grid grid-cols-6 gap-3">
            {CARS_DATA.map((car) => {
              const unlocked = unlockedCarIds.includes(car.id);
              const selected = selectedCarId === car.id;
              return (
                <button
                  key={car.id}
                  onClick={() => handleCarSelect(car.id)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                    selected
                      ? 'bg-cyan-500/10 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)]'
                      : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-black truncate">{car.name}</div>
                  <div className="text-[10px] text-slate-400 uppercase mt-0.5">{car.category}</div>

                  {!unlocked ? (
                    <div className="mt-2 text-[10px] font-bold text-amber-400 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      {car.price.toLocaleString()} COINS
                    </div>
                  ) : (
                    <div className="mt-2 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <Unlock className="w-3 h-3" />
                      OWNED
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Tab Content: Paint Shop */}
        {activeTab === 'paint' && (
          <div className="space-y-4">
            <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">Body Color</div>
            <div className="flex items-center gap-3">
              {PAINT_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => {
                    soundEngine.playUiClick();
                    updateCarCustomization(selectedCarId, { paintColor: color.value });
                  }}
                  className={`w-10 h-10 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                    activeCustomization.paintColor === color.value ? 'border-white scale-110 shadow-lg' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color.value }}
                >
                  {activeCustomization.paintColor === color.value && <Check className="w-5 h-5 text-slate-950" />}
                </button>
              ))}
            </div>

            <div className="text-xs font-bold uppercase text-slate-400 tracking-wider mt-4">Paint Finish</div>
            <div className="flex items-center gap-3">
              {(['gloss', 'matte', 'metallic', 'chameleon', 'chrome'] as const).map((finish) => (
                <button
                  key={finish}
                  onClick={() => {
                    soundEngine.playUiClick();
                    updateCarCustomization(selectedCarId, { paintType: finish });
                  }}
                  className={`p-2.5 px-5 rounded-xl border text-xs font-bold uppercase cursor-pointer ${
                    activeCustomization.paintType === finish ? 'bg-cyan-500 text-white border-cyan-400' : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {finish}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Underglow Neon */}
        {activeTab === 'neon' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Underglow Neon Light Bar</span>
              <button
                onClick={() => {
                  soundEngine.playUiClick();
                  updateCarCustomization(selectedCarId, { neonUnderglow: !activeCustomization.neonUnderglow });
                }}
                className={`p-2 px-5 rounded-xl text-xs font-bold uppercase border cursor-pointer ${
                  activeCustomization.neonUnderglow ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-950 text-slate-500 border-slate-800'
                }`}
              >
                {activeCustomization.neonUnderglow ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>

            <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">Neon Color</div>
            <div className="flex items-center gap-3">
              {NEON_COLORS.map((neon) => (
                <button
                  key={neon.value}
                  onClick={() => {
                    soundEngine.playUiClick();
                    updateCarCustomization(selectedCarId, { neonColor: neon.value });
                  }}
                  className={`w-10 h-10 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                    activeCustomization.neonColor === neon.value ? 'border-white scale-110 shadow-lg' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: neon.value }}
                >
                  {activeCustomization.neonColor === neon.value && <Check className="w-5 h-5 text-slate-950" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Unlock Action Button */}
        {!isUnlocked && (
          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-300">
              Unlock {activeCarSpecs.name} to customize and race!
            </div>
            <button
              id="unlock-car-btn"
              onClick={handleUnlock}
              disabled={coins < activeCarSpecs.price}
              className={`p-3.5 px-8 rounded-xl font-extrabold uppercase tracking-wider text-sm flex items-center gap-2 shadow-xl ${
                coins >= activeCarSpecs.price
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 cursor-pointer shadow-amber-500/25'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Lock className="w-5 h-5" />
              Unlock for {activeCarSpecs.price.toLocaleString()} Coins
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
