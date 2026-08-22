import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

interface ChaseCameraProps {
  targetPosition: THREE.Vector3;
  targetRotationY: number;
  speedKmh: number;
  steeringAngle: number;
  isNitroActive: boolean;
  isDrifting: boolean;
  isColliding: boolean;
  cameraFov?: number;
}

export const ChaseCamera: React.FC<ChaseCameraProps> = ({
  targetPosition,
  targetRotationY,
  speedKmh,
  steeringAngle,
  isNitroActive,
  isDrifting,
  isColliding,
  cameraFov = 65
}) => {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3());
  const currentLookAt = useRef(new THREE.Vector3());
  const isInitializedRef = useRef(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Camera offset behind the car
    const distance = 8.0 + (speedKmh / 250) * 2.0;
    const height = 3.2 + (isNitroActive ? 0.4 : 0);

    const offset = new THREE.Vector3(
      Math.sin(targetRotationY) * distance,
      height,
      Math.cos(targetRotationY) * distance
    );

    // Add steering camera roll/tilt
    offset.x += steeringAngle * 1.5;

    // Collision & drift camera shake
    if (isColliding || (isDrifting && Math.random() > 0.5)) {
      offset.x += (Math.random() - 0.5) * 0.25;
      offset.y += (Math.random() - 0.5) * 0.25;
    }

    const idealCameraPos = targetPosition.clone().add(offset);
    const idealLookAt = targetPosition.clone().add(new THREE.Vector3(0, 1.2, 0));

    if (!isInitializedRef.current) {
      currentPos.current.copy(idealCameraPos);
      currentLookAt.current.copy(idealLookAt);
      isInitializedRef.current = true;
    } else {
      currentPos.current.lerp(idealCameraPos, dt * 8);
      currentLookAt.current.lerp(idealLookAt, dt * 10);
    }

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);

    // Dynamic FOV zoom on Nitro/Speed
    const perspectiveCamera = camera as THREE.PerspectiveCamera;
    const targetFov = cameraFov + (speedKmh / 280) * 12 + (isNitroActive ? 12 : 0);
    perspectiveCamera.fov = THREE.MathUtils.lerp(perspectiveCamera.fov, targetFov, dt * 6);
    perspectiveCamera.updateProjectionMatrix();
  });

  return null;
};
