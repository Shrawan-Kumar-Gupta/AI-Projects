import * as THREE from 'three';
import { AIRacer } from '../../types/game';

export class AIController {
  public updateAIRacers(
    racers: AIRacer[],
    trackSpline: THREE.CatmullRomCurve3 | null,
    playerPos: THREE.Vector3,
    delta: number
  ): AIRacer[] {
    if (!trackSpline) return racers;

    const totalLen = trackSpline.getLength();

    return racers.map((racer, index) => {
      // Speed multiplier according to difficulty
      const speedMult = racer.difficulty === 'extreme' ? 1.15 : racer.difficulty === 'hard' ? 1.05 : 0.95;
      const targetSpeed = (240 + index * 10) * speedMult; // km/h

      racer.speed = THREE.MathUtils.lerp(racer.speed, targetSpeed, delta * 2);
      const speedMs = racer.speed / 3.6;

      // Advance along spline
      racer.distanceOnSpline += (speedMs * delta) / totalLen;
      if (racer.distanceOnSpline >= 1.0) {
        racer.distanceOnSpline -= 1.0;
        racer.lap += 1;
      }

      return racer;
    });
  }
}

export const aiController = new AIController();
