import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { WeatherType } from '../../types/game';

interface WeatherEffectsProps {
  weather: WeatherType;
}

export const WeatherEffects: React.FC<WeatherEffectsProps> = ({ weather }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const particleCount = weather === 'rain' || weather === 'storm' ? 3000 : weather === 'snow' ? 2000 : 500;

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 200;
      pos[i * 3 + 1] = Math.random() * 80;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 200;

      vel[i * 3] = (Math.random() - 0.5) * 0.2;
      vel[i * 3 + 1] = weather === 'rain' || weather === 'storm' ? -1.8 - Math.random() : -0.2 - Math.random() * 0.2;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return [pos, vel];
  }, [particleCount, weather]);

  useFrame(() => {
    if (!pointsRef.current) return;
    const geo = pointsRef.current.geometry;
    const posArr = geo.attributes.position.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      posArr[i * 3 + 1] += velocities[i * 3 + 1];

      // Reset when particle hits ground
      if (posArr[i * 3 + 1] < 0) {
        posArr[i * 3 + 1] = 80;
      }
    }
    geo.attributes.position.needsUpdate = true;
  });

  if (weather === 'sunny' || weather === 'cloudy') return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={weather === 'rain' || weather === 'storm' ? 0.35 : 0.6}
        color={weather === 'snow' ? '#f8fafc' : '#38bdf8'}
        transparent
        opacity={0.7}
      />
    </points>
  );
};
