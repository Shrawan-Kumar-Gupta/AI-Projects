import { Achievement } from '../types/game';

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_victory',
    title: 'Checkered Flag',
    description: 'Win your very first race in Quick Race or Championship mode.',
    iconName: 'Trophy',
    unlocked: false,
    rewardCoins: 2500,
    progress: 0,
    maxProgress: 1
  },
  {
    id: 'drift_master',
    title: 'Drift King',
    description: 'Accumulate 10,000 total drift points across all races.',
    iconName: 'Wind',
    unlocked: false,
    rewardCoins: 5000,
    progress: 0,
    maxProgress: 10000
  },
  {
    id: 'speed_demon',
    title: 'Speed Demon',
    description: 'Reach a top speed over 300 km/h with Nitro Boost.',
    iconName: 'Flame',
    unlocked: false,
    rewardCoins: 3500,
    progress: 0,
    maxProgress: 300
  },
  {
    id: 'hands_free_pro',
    title: 'Gesture Master',
    description: 'Complete a full 3-lap race using webcam hand gesture controls only.',
    iconName: 'Hand',
    unlocked: false,
    rewardCoins: 7500,
    progress: 0,
    maxProgress: 3
  },
  {
    id: 'garage_collector',
    title: 'Supreme Collector',
    description: 'Unlock at least 4 different cars in your garage.',
    iconName: 'Car',
    unlocked: false,
    rewardCoins: 10000,
    progress: 1,
    maxProgress: 4
  },
  {
    id: 'map_explorer',
    title: 'World Explorer',
    description: 'Race on all 5 environments (City, Desert, Snow, Forest, Coastal).',
    iconName: 'Compass',
    unlocked: false,
    rewardCoins: 8000,
    progress: 1,
    maxProgress: 5
  }
];
