import { DetectedGesture } from '../types/gesture';

export interface GestureInfo {
  type: DetectedGesture;
  name: string;
  description: string;
  iconName: string;
  instruction: string;
  keyboardShortcut: string;
}

export const GESTURE_INFO_LIST: Record<DetectedGesture, GestureInfo> = {
  none: {
    type: 'none',
    name: 'Neutral Hand',
    description: 'Keep hand visible and relaxed in center frame.',
    iconName: 'Hand',
    instruction: 'Keep hand in center frame',
    keyboardShortcut: '-'
  },
  steering_left: {
    type: 'steering_left',
    name: 'Steer Left',
    description: 'Move hand towards left side of the camera frame.',
    iconName: 'ArrowLeft',
    instruction: 'Move hand left',
    keyboardShortcut: 'A / ←'
  },
  steering_right: {
    type: 'steering_right',
    name: 'Steer Right',
    description: 'Move hand towards right side of the camera frame.',
    iconName: 'ArrowRight',
    instruction: 'Move hand right',
    keyboardShortcut: 'D / →'
  },
  accelerate: {
    type: 'accelerate',
    name: 'Accelerate',
    description: 'Open hand with all 5 fingers extended outward.',
    iconName: 'Zap',
    instruction: 'Open palm facing camera',
    keyboardShortcut: 'W / ↑'
  },
  brake: {
    type: 'brake',
    name: 'Brake / Reverse',
    description: 'Close hand into a firm fist.',
    iconName: 'OctagonAlert',
    instruction: 'Close fist',
    keyboardShortcut: 'S / ↓'
  },
  reverse: {
    type: 'reverse',
    name: 'Reverse',
    description: 'Point thumb downward for 1 second.',
    iconName: 'RotateCcw',
    instruction: 'Thumb pointing down',
    keyboardShortcut: 'S (Hold)'
  },
  nitro: {
    type: 'nitro',
    name: 'Nitro Boost',
    description: 'Give a Thumbs Up gesture.',
    iconName: 'Flame',
    instruction: 'Thumbs Up sign',
    keyboardShortcut: 'Left Shift'
  },
  drift: {
    type: 'drift',
    name: 'Hand Brake / Drift',
    description: 'Make a Peace Sign (V gesture) with index and middle finger.',
    iconName: 'Wind',
    instruction: 'Peace sign (2 fingers)',
    keyboardShortcut: 'Spacebar'
  },
  pause: {
    type: 'pause',
    name: 'Pause Game',
    description: 'Hold open palm steady directly facing the camera.',
    iconName: 'Pause',
    instruction: 'Hold palm steady facing camera',
    keyboardShortcut: 'Esc'
  },
  resume: {
    type: 'resume',
    name: 'Resume Game',
    description: 'Open palm to resume when paused.',
    iconName: 'Play',
    instruction: 'Open palm',
    keyboardShortcut: 'Esc'
  },
  restart: {
    type: 'restart',
    name: 'Restart Race',
    description: 'Wave hand rapidly side to side.',
    iconName: 'RefreshCw',
    instruction: 'Rapid hand wave left-right',
    keyboardShortcut: 'R'
  },
  change_camera: {
    type: 'change_camera',
    name: 'Change Camera',
    description: 'Show 3 fingers (Index, Middle, Ring).',
    iconName: 'Camera',
    instruction: 'Show 3 fingers',
    keyboardShortcut: 'C'
  },
  headlights: {
    type: 'headlights',
    name: 'Toggle Headlights',
    description: 'Extend only the little (pinky) finger.',
    iconName: 'Lightbulb',
    instruction: 'Extend pinky finger',
    keyboardShortcut: 'L'
  },
  horn: {
    type: 'horn',
    name: 'Honk Horn',
    description: 'Point index finger straight upward.',
    iconName: 'Volume2',
    instruction: 'Point index finger up',
    keyboardShortcut: 'H'
  },
  pinch_select: {
    type: 'pinch_select',
    name: 'Menu Select',
    description: 'Pinch thumb and index finger tips together.',
    iconName: 'MousePointerClick',
    instruction: 'Pinch thumb & index tips',
    keyboardShortcut: 'Enter / Click'
  }
};
