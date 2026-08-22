import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CarSpecs, CarCustomization } from '../types/game';
import { CARS_DATA, DEFAULT_CUSTOMIZATION } from '../constants/cars';

interface GarageState {
  unlockedCarIds: string[];
  selectedCarId: string;
  carCustomizations: Record<string, CarCustomization>;
  coins: number;
  xp: number;

  // Actions
  selectCar: (id: string) => void;
  unlockCar: (id: string, price: number) => boolean;
  updateCarCustomization: (carId: string, custom: Partial<CarCustomization>) => void;
  addCoins: (amount: number) => void;
  addXp: (amount: number) => void;
  getActiveCarSpecs: () => CarSpecs;
  getActiveCustomization: () => CarCustomization;
}

export const useGarageStore = create<GarageState>()(
  persist(
    (set, get) => ({
      unlockedCarIds: ['apex_gt'],
      selectedCarId: 'apex_gt',
      carCustomizations: {
        apex_gt: { ...DEFAULT_CUSTOMIZATION },
        titan_r: { ...DEFAULT_CUSTOMIZATION, paintColor: '#ef4444' },
        venom_v10: { ...DEFAULT_CUSTOMIZATION, paintColor: '#f59e0b' },
        phantom_ev: { ...DEFAULT_CUSTOMIZATION, paintColor: '#8b5cf6' },
        juggernaut_x: { ...DEFAULT_CUSTOMIZATION, paintColor: '#10b981' },
        aero_vision: { ...DEFAULT_CUSTOMIZATION, paintColor: '#00f0ff', paintType: 'chameleon' }
      },
      coins: 5000,
      xp: 1200,

      selectCar: (id) => {
        if (get().unlockedCarIds.includes(id)) {
          set({ selectedCarId: id });
        }
      },

      unlockCar: (id, price) => {
        const { coins, unlockedCarIds } = get();
        if (coins >= price && !unlockedCarIds.includes(id)) {
          set({
            coins: coins - price,
            unlockedCarIds: [...unlockedCarIds, id],
            selectedCarId: id
          });
          return true;
        }
        return false;
      },

      updateCarCustomization: (carId, newCustom) => set((state) => ({
        carCustomizations: {
          ...state.carCustomizations,
          [carId]: {
            ...state.carCustomizations[carId] || DEFAULT_CUSTOMIZATION,
            ...newCustom
          }
        }
      })),

      addCoins: (amount) => set((state) => ({ coins: state.coins + amount })),

      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),

      getActiveCarSpecs: () => {
        const { selectedCarId } = get();
        return CARS_DATA.find((c) => c.id === selectedCarId) || CARS_DATA[0];
      },

      getActiveCustomization: () => {
        const { selectedCarId, carCustomizations } = get();
        return carCustomizations[selectedCarId] || DEFAULT_CUSTOMIZATION;
      }
    }),
    {
      name: 'apex_garage_persistence'
    }
  )
);
