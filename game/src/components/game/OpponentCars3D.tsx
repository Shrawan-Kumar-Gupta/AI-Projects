import React from 'react';
import * as THREE from 'three';
import { AIRacer } from '../../types/game';
import { CARS_DATA, DEFAULT_CUSTOMIZATION } from '../../constants/cars';
import { Car3D } from './Car3D';

interface OpponentCars3DProps {
  aiRacers: AIRacer[];
  trackSpline: THREE.CatmullRomCurve3;
}

export const OpponentCars3D: React.FC<OpponentCars3DProps> = ({ aiRacers, trackSpline }) => {
  return (
    <group>
      {aiRacers.map((racer, index) => {
        const t = Math.max(0, Math.min(1, racer.distanceOnSpline % 1.0));
        const pos = trackSpline.getPointAt(t);
        const tangent = trackSpline.getTangentAt(t);
        const heading = Math.atan2(tangent.x, tangent.z);

        // Side lane offset so AI cars don't overlap on exact centerline
        const sideOffset = (index % 2 === 0 ? 1 : -1) * (3 + index * 1.5);
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
        const finalPos = pos.clone().addScaledVector(normal, sideOffset);

        const carSpecs = CARS_DATA.find((c) => c.id === racer.carId) || CARS_DATA[1];
        const customization = racer.customization || { ...DEFAULT_CUSTOMIZATION, paintColor: racer.color };

        return (
          <group key={racer.id} position={finalPos} rotation={[0, heading, 0]}>
            <Car3D carSpecs={carSpecs} customization={customization} headlightsOn={true} />
          </group>
        );
      })}
    </group>
  );
};
