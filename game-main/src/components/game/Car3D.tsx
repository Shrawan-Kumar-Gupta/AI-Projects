import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CarSpecs, CarCustomization } from '../../types/game';

interface Car3DProps {
  carSpecs: CarSpecs;
  customization: CarCustomization;
  steeringAngle?: number;
  bodyRoll?: number;
  bodyPitch?: number;
  headlightsOn?: boolean;
  isNitroActive?: boolean;
}

export const Car3D: React.FC<Car3DProps> = ({
  carSpecs,
  customization,
  steeringAngle = 0,
  bodyRoll = 0,
  bodyPitch = 0,
  headlightsOn = true,
  isNitroActive = false
}) => {
  const frontLeftWheelRef = useRef<THREE.Group>(null);
  const frontRightWheelRef = useRef<THREE.Group>(null);
  const bodyGroupRef = useRef<THREE.Group>(null);

  // Apply steering rotation to front wheels and body roll/pitch
  useFrame((_, delta) => {
    if (frontLeftWheelRef.current) {
      frontLeftWheelRef.current.rotation.y = steeringAngle * 1.2;
    }
    if (frontRightWheelRef.current) {
      frontRightWheelRef.current.rotation.y = steeringAngle * 1.2;
    }
    if (bodyGroupRef.current) {
      bodyGroupRef.current.rotation.z = THREE.MathUtils.lerp(bodyGroupRef.current.rotation.z, bodyRoll, delta * 12);
      bodyGroupRef.current.rotation.x = THREE.MathUtils.lerp(bodyGroupRef.current.rotation.x, bodyPitch, delta * 12);
    }
  });

  const { width, height, length } = carSpecs.dimensions;
  const mainPaintColor = customization.paintColor || '#00f0ff';
  const rimColor = customization.rimColor || '#1e293b';

  return (
    <group ref={bodyGroupRef}>
      {/* 1. Main Chassis & Body Shell */}
      <mesh position={[0, height * 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height * 0.45, length]} />
        <meshStandardMaterial
          color={mainPaintColor}
          metalness={customization.paintType === 'metallic' || customization.paintType === 'chrome' ? 0.9 : 0.2}
          roughness={customization.paintType === 'matte' ? 0.8 : 0.15}
        />
      </mesh>

      {/* 2. Cabin Roof & Glass Canopy */}
      <mesh position={[0, height * 0.72, -length * 0.05]} castShadow>
        <boxGeometry args={[width * 0.82, height * 0.45, length * 0.52]} />
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.9}
          roughness={0.1}
          opacity={customization.windowTint === 'dark' ? 0.95 : 0.75}
          transparent
        />
      </mesh>

      {/* Windshield Slope */}
      <mesh position={[0, height * 0.65, length * 0.22]} rotation={[0.55, 0, 0]} castShadow>
        <boxGeometry args={[width * 0.8, height * 0.38, length * 0.12]} />
        <meshStandardMaterial color="#0284c7" metalness={0.8} roughness={0.1} transparent opacity={0.8} />
      </mesh>

      {/* 3. LED Headlights */}
      <mesh position={[-width * 0.36, height * 0.4, length * 0.49]}>
        <boxGeometry args={[width * 0.2, height * 0.15, 0.1]} />
        <meshBasicMaterial color="#e0f2fe" />
      </mesh>
      <mesh position={[width * 0.36, height * 0.4, length * 0.49]}>
        <boxGeometry args={[width * 0.2, height * 0.15, 0.1]} />
        <meshBasicMaterial color="#e0f2fe" />
      </mesh>

      {headlightsOn && (
        <>
          <spotLight
            position={[-width * 0.35, height * 0.4, length * 0.5]}
            target-position={[-width * 0.35, 0, length * 0.5 + 20]}
            angle={0.4}
            penumbra={0.5}
            intensity={8}
            color="#00f0ff"
            castShadow
          />
          <spotLight
            position={[width * 0.35, height * 0.4, length * 0.5]}
            target-position={[width * 0.35, 0, length * 0.5 + 20]}
            angle={0.4}
            penumbra={0.5}
            intensity={8}
            color="#00f0ff"
            castShadow
          />
        </>
      )}

      {/* 4. Rear Taillight Bar */}
      <mesh position={[0, height * 0.48, -length * 0.495]}>
        <boxGeometry args={[width * 0.88, height * 0.12, 0.08]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      {/* 5. Custom Spoiler */}
      {customization.spoilerStyle !== 'none' && (
        <group position={[0, height * 0.85, -length * 0.42]}>
          {/* Spoiler Legs */}
          <mesh position={[-width * 0.32, -0.1, 0]}>
            <boxGeometry args={[0.06, 0.25, 0.15]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[width * 0.32, -0.1, 0]}>
            <boxGeometry args={[0.06, 0.25, 0.15]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Spoiler Wing Blade */}
          <mesh position={[0, 0.05, 0]} castShadow>
            <boxGeometry args={[width * 0.95, 0.05, 0.28]} />
            <meshStandardMaterial color={mainPaintColor} metalness={0.8} />
          </mesh>
        </group>
      )}

      {/* 6. Underglow Neon */}
      {customization.neonUnderglow && (
        <pointLight
          position={[0, 0.05, 0]}
          color={customization.neonColor || '#00f0ff'}
          intensity={6}
          distance={4}
        />
      )}

      {/* 7. Wheels & Rims (Front Left, Front Right, Rear Left, Rear Right) */}
      {/* Front Left Wheel */}
      <group ref={frontLeftWheelRef} position={[-width * 0.48, height * 0.25, length * 0.32]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[height * 0.28, height * 0.28, 0.32, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        {/* Rim cap */}
        <mesh position={[-0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[height * 0.18, height * 0.18, 0.02, 16]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Front Right Wheel */}
      <group ref={frontRightWheelRef} position={[width * 0.48, height * 0.25, length * 0.32]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[height * 0.28, height * 0.28, 0.32, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        <mesh position={[0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[height * 0.18, height * 0.18, 0.02, 16]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Rear Left Wheel */}
      <group position={[-width * 0.48, height * 0.25, -length * 0.32]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[height * 0.3, height * 0.3, 0.36, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        <mesh position={[-0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[height * 0.2, height * 0.2, 0.02, 16]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Rear Right Wheel */}
      <group position={[width * 0.48, height * 0.25, -length * 0.32]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[height * 0.3, height * 0.3, 0.36, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        <mesh position={[0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[height * 0.2, height * 0.2, 0.02, 16]} />
          <meshStandardMaterial color={rimColor} metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Nitro Flame Effects */}
      {isNitroActive && (
        <group position={[0, height * 0.2, -length * 0.5]}>
          <pointLight color="#38bdf8" intensity={12} distance={6} />
          <mesh position={[-width * 0.25, 0, -0.4]}>
            <coneGeometry args={[0.15, 0.8, 12]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[width * 0.25, 0, -0.4]}>
            <coneGeometry args={[0.15, 0.8, 12]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      )}
    </group>
  );
};
