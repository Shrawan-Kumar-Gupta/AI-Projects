import { useEffect, useState } from 'react';
import { ControlInputs } from '../types/gesture';

export function useKeyboardControls(): ControlInputs {
  const [controls, setControls] = useState<ControlInputs>({
    steering: 0,
    throttle: 0,
    brake: 0,
    reverse: false,
    nitro: false,
    drift: false,
    horn: false,
    headlights: false,
    changeCameraTrigger: false,
    pauseTrigger: false,
    restartTrigger: false
  });

  useEffect(() => {
    const keysPressed: Record<string, boolean> = {};

    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid key trapping inside input fields
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;

      keysPressed[e.code] = true;
      keysPressed[e.key] = true;

      updateControls();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      delete keysPressed[e.code];
      delete keysPressed[e.key];

      updateControls();
    };

    const updateControls = () => {
      let steer = 0;
      if (keysPressed['KeyA'] || keysPressed['ArrowLeft']) steer -= 1;
      if (keysPressed['KeyD'] || keysPressed['ArrowRight']) steer += 1;

      let throttle = 0;
      if (keysPressed['KeyW'] || keysPressed['ArrowUp']) throttle = 1;

      let brake = 0;
      if (keysPressed['KeyS'] || keysPressed['ArrowDown']) brake = 1;

      setControls({
        steering: steer,
        throttle,
        brake,
        reverse: !!(keysPressed['KeyS'] || keysPressed['ArrowDown']),
        nitro: !!(keysPressed['ShiftLeft'] || keysPressed['ShiftRight']),
        drift: !!(keysPressed['Space']),
        horn: !!(keysPressed['KeyH']),
        headlights: !!(keysPressed['KeyL']),
        changeCameraTrigger: !!(keysPressed['KeyC']),
        pauseTrigger: !!(keysPressed['Escape']),
        restartTrigger: !!(keysPressed['KeyR'])
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return controls;
}
