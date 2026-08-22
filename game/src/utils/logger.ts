/**
 * Apex Motion - Structured Gesture & Camera Pipeline Logger
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

const IS_DEV = true; // Enabled for structured gesture pipeline logging

export function logGesturePipeline(stage: string, details?: any, level: LogLevel = 'info') {
  if (!IS_DEV && level === 'debug') return;

  const timestamp = new Date().toISOString().substring(11, 23);
  const prefix = `[GesturePipeline ${timestamp}]`;

  switch (level) {
    case 'error':
      console.error(`${prefix} ❌ ${stage}`, details !== undefined ? details : '');
      break;
    case 'warn':
      console.warn(`${prefix} ⚠️ ${stage}`, details !== undefined ? details : '');
      break;
    case 'debug':
      console.debug(`${prefix} 🔍 ${stage}`, details !== undefined ? details : '');
      break;
    case 'info':
    default:
      console.log(`${prefix} 📹 ${stage}`, details !== undefined ? details : '');
      break;
  }
}
