import React, { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGameStore } from '../../stores/useGameStore';
import { useGarageStore } from '../../stores/useGarageStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { MAPS_DATA } from '../../constants/maps';
import { createTrackSpline } from '../../utils/mathUtils';
import { vehiclePhysics } from '../../services/physics/vehiclePhysics';
import { aiController } from '../../services/ai/aiController';
import { ControlInputs } from '../../types/gesture';
import { Car3D } from './Car3D';
import { OpponentCars3D } from './OpponentCars3D';
import { TrackEnvironment } from './TrackEnvironment';
import { ChaseCamera } from './ChaseCamera';
import { WeatherEffects } from './WeatherEffects';

interface GameCanvasProps {
  controlInputs: ControlInputs;
}

const RaceLoopComponent: React.FC<{ controlInputs: ControlInputs }> = ({ controlInputs }) => {
  const { activeMapId, raceStatus, updateTelemetry, passCheckpoint, completeLap, updateAIRacers, aiRacers } = useGameStore();
  const activeCarSpecs = useGarageStore((s) => s.getActiveCarSpecs());
  const activeCustomization = useGarageStore((s) => s.getActiveCustomization());
  const cameraFov = useSettingsStore((s) => s.cameraFov);

  const mapData = MAPS_DATA[activeMapId];
  const trackSpline = useMemo(() => createTrackSpline(mapData.trackSplinePoints), [mapData]);

  const carGroupRef = useRef<THREE.Group>(null);
  const physicsStateRef = useRef(vehiclePhysics.update(0.016, controlInputs, activeCarSpecs, activeCustomization));

  // Initialize track physics and start position
  useEffect(() => {
    vehiclePhysics.setTrackSpline(trackSpline);
    const startPoint = trackSpline.getPointAt(0);
    const tangent = trackSpline.getTangentAt(0);
    const startHeading = Math.atan2(tangent.x, tangent.z);
    vehiclePhysics.resetPosition(startPoint, startHeading);
  }, [trackSpline]);

  useFrame((_, delta) => {
    if (raceStatus !== 'racing' && raceStatus !== 'countdown') return;

    // Step player car physics
    const physics = vehiclePhysics.update(
      delta,
      raceStatus === 'countdown' ? { ...controlInputs, throttle: 0, brake: 1 } : controlInputs,
      activeCarSpecs,
      activeCustomization,
      mapData.gripModifier
    );

    physicsStateRef.current = physics;

    // Update 3D car group position & rotation
    if (carGroupRef.current) {
      carGroupRef.current.position.copy(physics.position);
      carGroupRef.current.rotation.copy(physics.rotation);
    }

    // Telemetry updates
    updateTelemetry(physics.speedKmh, physics.rpm, physics.gear, physics.nitroLevel);

    // Checkpoint & Lap Progress Checks
    const currentT = Math.max(0, Math.min(1, physics.distanceOnTrack % 1.0));
    const checkpointIndex = Math.floor(currentT * 8);
    if (checkpointIndex !== useGameStore.getState().currentCheckpointIndex) {
      passCheckpoint(checkpointIndex);
    }

    if (physics.distanceOnTrack >= 1.0 && currentT < 0.1) {
      completeLap();
    }

    // Update AI Racers
    const updatedAI = aiController.updateAIRacers(aiRacers, trackSpline, physics.position, delta);
    updateAIRacers(updatedAI);
  });

  const pState = physicsStateRef.current;

  return (
    <>
      {/* Lights & Atmosphere */}
      <ambientLight intensity={Math.max(0.85, mapData.ambientLightIntensity)} />
      <hemisphereLight args={[mapData.skyColor, mapData.groundColor, 0.7]} />
      <directionalLight
        position={mapData.sunPosition[0] === 0 ? [50, 100, 50] : mapData.sunPosition}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Track & Scenery */}
      <TrackEnvironment mapId={activeMapId} trackSpline={trackSpline} />

      {/* Player Car 3D Mesh */}
      <group ref={carGroupRef}>
        <Car3D
          carSpecs={activeCarSpecs}
          customization={activeCustomization}
          steeringAngle={pState.steeringAngle}
          bodyRoll={pState.bodyRoll}
          bodyPitch={pState.bodyPitch}
          headlightsOn={pState.headlightsOn}
          isNitroActive={pState.isNitroActive}
        />
      </group>

      {/* AI Opponent Cars */}
      <OpponentCars3D aiRacers={aiRacers} trackSpline={trackSpline} />

      {/* Weather Rain / Snow / Dust Particle System */}
      <WeatherEffects weather={mapData.weatherDefault} />

      {/* Chase Camera */}
      <ChaseCamera
        targetPosition={pState.position}
        targetRotationY={pState.rotation.y}
        speedKmh={pState.speedKmh}
        steeringAngle={pState.steeringAngle}
        isNitroActive={pState.isNitroActive}
        isDrifting={pState.isDrifting}
        isColliding={pState.isColliding}
        cameraFov={cameraFov}
      />
    </>
  );
};

export const GameCanvas: React.FC<GameCanvasProps> = ({ controlInputs }) => {
  const activeMapId = useGameStore((s) => s.activeMapId);
  const mapData = MAPS_DATA[activeMapId];

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-950">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        camera={{ position: [0, 5, 10], fov: 65 }}
      >
        <color attach="background" args={[mapData.skyColor]} />
        <fog attach="fog" args={[mapData.fogColor, 60, 650]} />
        <RaceLoopComponent controlInputs={controlInputs} />
      </Canvas>
    </div>
  );
};
