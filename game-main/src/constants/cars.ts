import { CarSpecs, CarCustomization } from '../types/game';

export const CARS_DATA: CarSpecs[] = [
  {
    id: 'apex_gt',
    name: 'Apex GT Sport',
    category: 'sports',
    topSpeed: 275,
    acceleration: 78,
    handling: 85,
    weight: 1420,
    grip: 82,
    nitroCapacity: 4,
    braking: 80,
    price: 0, // Unlocked by default
    unlocked: true,
    description: 'Precision engineering with balanced handling and reliable drift control. The ideal contender.',
    dimensions: { width: 1.9, height: 1.25, length: 4.4 }
  },
  {
    id: 'titan_r',
    name: 'Titan R V8',
    category: 'muscle',
    topSpeed: 290,
    acceleration: 88,
    handling: 68,
    weight: 1680,
    grip: 70,
    nitroCapacity: 5,
    braking: 75,
    price: 15000,
    unlocked: false,
    description: 'Raw American V8 torque. Explosive straight-line speed with heavy drift power.',
    dimensions: { width: 2.0, height: 1.3, length: 4.7 }
  },
  {
    id: 'venom_v10',
    name: 'Venom V10 Super',
    category: 'supercar',
    topSpeed: 335,
    acceleration: 92,
    handling: 88,
    weight: 1350,
    grip: 89,
    nitroCapacity: 6,
    braking: 90,
    price: 35000,
    unlocked: false,
    description: 'V10 naturally aspirated monster. Razor-sharp steering and extreme aerodynamic downforce.',
    dimensions: { width: 2.05, height: 1.15, length: 4.6 }
  },
  {
    id: 'phantom_ev',
    name: 'Phantom E-Force',
    category: 'electric',
    topSpeed: 320,
    acceleration: 98,
    handling: 82,
    weight: 1850,
    grip: 88,
    nitroCapacity: 5,
    braking: 92,
    price: 50000,
    unlocked: false,
    description: 'Dual electric motors delivering instant 0-100 acceleration in under 2.1 seconds.',
    dimensions: { width: 1.98, height: 1.22, length: 4.55 }
  },
  {
    id: 'juggernaut_x',
    name: 'Juggernaut X SUV',
    category: 'suv',
    topSpeed: 260,
    acceleration: 75,
    handling: 72,
    weight: 2200,
    grip: 94,
    nitroCapacity: 4,
    braking: 85,
    price: 25000,
    unlocked: false,
    description: 'All-terrain AWD performance SUV. Impenetrable stability in snow and desert sand.',
    dimensions: { width: 2.1, height: 1.6, length: 4.8 }
  },
  {
    id: 'aero_vision',
    name: 'Aero Vision Hyper',
    category: 'hypercar',
    topSpeed: 380,
    acceleration: 99,
    handling: 96,
    weight: 1180,
    grip: 96,
    nitroCapacity: 8,
    braking: 98,
    price: 100000,
    unlocked: false,
    description: 'Carbon-fiber track hypercar with active aero flaps and legendary cornering speed.',
    dimensions: { width: 2.1, height: 1.1, length: 4.85 }
  }
];

export const DEFAULT_CUSTOMIZATION: CarCustomization = {
  paintColor: '#00e5ff', // Neon Cyan
  paintType: 'metallic',
  rimStyle: 'sport_mesh',
  rimColor: '#1e293b',
  spoilerStyle: 'gt_wing',
  bodyKit: 'widebody',
  windowTint: 'dark',
  licensePlate: 'APEX-1',
  neonUnderglow: true,
  neonColor: '#00f0ff',
  decalStyle: 'racing_stripes',
  suspensionHeight: 0
};

export const PAINT_COLORS = [
  { name: 'Cyber Cyan', value: '#00f0ff' },
  { name: 'Velocity Crimson', value: '#ef4444' },
  { name: 'Electric Gold', value: '#f59e0b' },
  { name: 'Acid Lime', value: '#10b981' },
  { name: 'Royal Violet', value: '#8b5cf6' },
  { name: 'Phantom Black', value: '#0f172a' },
  { name: 'Pure Platinum', value: '#f8fafc' },
  { name: 'Solar Orange', value: '#f97316' }
];

export const NEON_COLORS = [
  { name: 'Electric Blue', value: '#00f0ff' },
  { name: 'Laser Magenta', value: '#ec4899' },
  { name: 'Neon Green', value: '#22c55e' },
  { name: 'Amber Gold', value: '#eab308' },
  { name: 'Ultra Purple', value: '#a855f7' }
];
