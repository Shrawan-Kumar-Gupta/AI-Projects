import { MapEnvironment, WeatherType } from '../types/game';

export interface MapData {
  id: MapEnvironment;
  name: string;
  subtitle: string;
  description: string;
  thumbnailColor: string;
  gradient: string;
  weatherDefault: WeatherType;
  gripModifier: number; // 0.6 to 1.0
  trackLengthMeters: number;
  lapsCount: number;
  fogColor: string;
  fogDensity: number;
  sunPosition: [number, number, number];
  skyColor: string;
  groundColor: string;
  ambientLightIntensity: number;
  unlocked: boolean;
  unlockCost: number;
  trackRadiusX: number;
  trackRadiusZ: number;
  trackSplinePoints: Array<[number, number, number]>;
}

export const MAPS_DATA: Record<MapEnvironment, MapData> = {
  night_city: {
    id: 'night_city',
    name: 'Neo Tokyo Expressway',
    subtitle: 'Night City',
    description: 'High-speed elevated expressway weaving through neon skyscrapers, glowing tunnels, and wet asphalt reflections.',
    thumbnailColor: '#06b6d4',
    gradient: 'from-cyan-900 via-indigo-950 to-slate-900',
    weatherDefault: 'rain',
    gripModifier: 0.85,
    trackLengthMeters: 3800,
    lapsCount: 3,
    fogColor: '#0f172a',
    fogDensity: 0.001,
    sunPosition: [80, 150, 80],
    skyColor: '#0c1938',
    groundColor: '#1e293b',
    ambientLightIntensity: 1.2,
    unlocked: true,
    unlockCost: 0,
    trackRadiusX: 180,
    trackRadiusZ: 140,
    trackSplinePoints: [
      [0, 0, 0],
      [120, 5, -80],
      [220, 0, -160],
      [160, -2, -260],
      [30, 8, -320],
      [-120, 0, -280],
      [-220, 10, -180],
      [-190, 0, -80],
      [-100, -3, 20]
    ]
  },
  desert: {
    id: 'desert',
    name: 'Dune Canyon Run',
    subtitle: 'Desert Oasis',
    description: 'Blazing sunset over desert sand dunes, rocky Canyons, dust devils, and sweeping wide drifts.',
    thumbnailColor: '#f59e0b',
    gradient: 'from-amber-900 via-orange-950 to-stone-900',
    weatherDefault: 'sunny',
    gripModifier: 0.9,
    trackLengthMeters: 4200,
    lapsCount: 3,
    fogColor: '#78350f',
    fogDensity: 0.0008,
    sunPosition: [150, 140, -100],
    skyColor: '#ea580c',
    groundColor: '#d97706',
    ambientLightIntensity: 1.4,
    unlocked: true,
    unlockCost: 0,
    trackRadiusX: 220,
    trackRadiusZ: 160,
    trackSplinePoints: [
      [0, 0, 0],
      [150, 12, -90],
      [260, 25, -180],
      [180, 5, -310],
      [20, -5, -340],
      [-140, 15, -290],
      [-240, 2, -160],
      [-180, -8, -60],
      [-80, 0, 10]
    ]
  },
  snow: {
    id: 'snow',
    name: 'Glacier Pass Summit',
    subtitle: 'Snow Mountain',
    description: 'Ice-slick mountain hairpin curves, snowfall, frozen lake vistas, and pine forest ridges.',
    thumbnailColor: '#38bdf8',
    gradient: 'from-sky-900 via-slate-900 to-blue-950',
    weatherDefault: 'snow',
    gripModifier: 0.65,
    trackLengthMeters: 4500,
    lapsCount: 3,
    fogColor: '#cbd5e1',
    fogDensity: 0.001,
    sunPosition: [100, 150, -80],
    skyColor: '#0284c7',
    groundColor: '#cbd5e1',
    ambientLightIntensity: 1.5,
    unlocked: false,
    unlockCost: 10000,
    trackRadiusX: 200,
    trackRadiusZ: 170,
    trackSplinePoints: [
      [0, 0, 0],
      [130, 18, -100],
      [230, 35, -210],
      [140, 10, -320],
      [-10, -15, -350],
      [-160, 5, -270],
      [-250, 20, -150],
      [-170, -2, -50],
      [-90, 0, 15]
    ]
  },
  forest: {
    id: 'forest',
    name: 'Redwood Creek Valley',
    subtitle: 'Forest Sanctuary',
    description: 'Winding mountain roads through towering redwood forests, wooden bridges, misty waterfalls, and river bends.',
    thumbnailColor: '#10b981',
    gradient: 'from-emerald-950 via-teal-950 to-zinc-900',
    weatherDefault: 'fog',
    gripModifier: 0.92,
    trackLengthMeters: 4000,
    lapsCount: 3,
    fogColor: '#047857',
    fogDensity: 0.0012,
    sunPosition: [100, 140, -120],
    skyColor: '#065f46',
    groundColor: '#15803d',
    ambientLightIntensity: 1.3,
    unlocked: false,
    unlockCost: 20000,
    trackRadiusX: 190,
    trackRadiusZ: 150,
    trackSplinePoints: [
      [0, 0, 0],
      [110, 2, -85],
      [210, -10, -170],
      [150, -5, -280],
      [0, 12, -310],
      [-130, -8, -250],
      [-210, 8, -140],
      [-160, 0, -55],
      [-75, 0, 10]
    ]
  },
  city_highway: {
    id: 'city_highway',
    name: 'Sunset Bay Ring',
    subtitle: 'Coastal Highway',
    description: 'Wide 6-lane ocean highway with long high-speed straights, coastal bridges, and golden hour reflections.',
    thumbnailColor: '#ec4899',
    gradient: 'from-fuchsia-950 via-rose-950 to-slate-900',
    weatherDefault: 'sunny',
    gripModifier: 1.0,
    trackLengthMeters: 5000,
    lapsCount: 3,
    fogColor: '#be185d',
    fogDensity: 0.0008,
    sunPosition: [200, 130, -150],
    skyColor: '#be185d',
    groundColor: '#475569',
    ambientLightIntensity: 1.4,
    unlocked: false,
    unlockCost: 35000,
    trackRadiusX: 250,
    trackRadiusZ: 180,
    trackSplinePoints: [
      [0, 0, 0],
      [180, 0, -110],
      [310, 0, -220],
      [220, 0, -380],
      [30, 0, -410],
      [-180, 0, -320],
      [-290, 0, -190],
      [-210, 0, -70],
      [-100, 0, 10]
    ]
  }
};
