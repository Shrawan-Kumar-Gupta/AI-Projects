import React, { useMemo } from 'react';
import * as THREE from 'three';
import { MapEnvironment } from '../../types/game';
import { MAPS_DATA } from '../../constants/maps';

interface TrackEnvironmentProps {
  mapId: MapEnvironment;
  trackSpline: THREE.CatmullRomCurve3;
}

// Custom flat road ribbon generator along CatmullRomCurve3
function createRoadRibbonGeometry(trackSpline: THREE.CatmullRomCurve3, width: number = 24, numSamples: number = 350) {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const normals: number[] = [];

  for (let i = 0; i <= numSamples; i++) {
    const t = (i / numSamples) % 1.0;
    const point = trackSpline.getPointAt(t);
    const tangent = trackSpline.getTangentAt(t);

    const up = new THREE.Vector3(0, 1, 0);
    let side = new THREE.Vector3().crossVectors(tangent, up).normalize();
    if (side.lengthSq() < 0.001) {
      side = new THREE.Vector3(1, 0, 0);
    }

    const halfW = width / 2;
    const leftPt = point.clone().addScaledVector(side, -halfW);
    const rightPt = point.clone().addScaledVector(side, halfW);

    leftPt.y += 0.08;
    rightPt.y += 0.08;

    positions.push(leftPt.x, leftPt.y, leftPt.z);
    positions.push(rightPt.x, rightPt.y, rightPt.z);

    normals.push(0, 1, 0);
    normals.push(0, 1, 0);

    const vCoord = (i / numSamples) * 40;
    uvs.push(0, vCoord);
    uvs.push(1, vCoord);
  }

  for (let i = 0; i < numSamples; i++) {
    const v0 = i * 2;
    const v1 = i * 2 + 1;
    const v2 = (i + 1) * 2;
    const v3 = (i + 1) * 2 + 1;

    indices.push(v0, v1, v2);
    indices.push(v1, v3, v2);
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  return geometry;
}

export const TrackEnvironment: React.FC<TrackEnvironmentProps> = ({ mapId, trackSpline }) => {
  const mapData = MAPS_DATA[mapId];

  // Generate flat asphalt road ribbon surface
  const roadRibbonGeometry = useMemo(() => {
    return createRoadRibbonGeometry(trackSpline, 24, 350);
  }, [trackSpline]);

  // Generate left and right track edge curves for neon guardrails
  const [leftEdgeCurve, rightEdgeCurve] = useMemo(() => {
    const leftPts: THREE.Vector3[] = [];
    const rightPts: THREE.Vector3[] = [];
    const numSamples = 180;
    for (let i = 0; i < numSamples; i++) {
      const t = i / numSamples;
      const point = trackSpline.getPointAt(t);
      const tangent = trackSpline.getTangentAt(t);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      leftPts.push(point.clone().addScaledVector(normal, -12));
      rightPts.push(point.clone().addScaledVector(normal, 12));
    }
    return [
      new THREE.CatmullRomCurve3(leftPts, true),
      new THREE.CatmullRomCurve3(rightPts, true)
    ];
  }, [trackSpline]);

  const leftGuardrailGeo = useMemo(() => new THREE.TubeGeometry(leftEdgeCurve, 180, 0.35, 8, true), [leftEdgeCurve]);
  const rightGuardrailGeo = useMemo(() => new THREE.TubeGeometry(rightEdgeCurve, 180, 0.35, 8, true), [rightEdgeCurve]);

  // Generate checkpoint arches along track
  const checkpointPositions = useMemo(() => {
    const points: Array<{ pos: THREE.Vector3; index: number }> = [];
    for (let i = 0; i < 8; i++) {
      const t = i / 8;
      const point = trackSpline.getPointAt(t);
      points.push({ pos: point, index: i });
    }
    return points;
  }, [trackSpline]);

  // Generate environment decorative scenery meshes
  const sceneryObjects = useMemo(() => {
    const objects: Array<{ pos: THREE.Vector3; scale: number; type: string }> = [];
    for (let i = 0; i < 120; i++) {
      const t = Math.random();
      const point = trackSpline.getPointAt(t);
      const tangent = trackSpline.getTangentAt(t);
      const side = Math.random() > 0.5 ? 1 : -1;
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      const offsetDist = 20 + Math.random() * 80;
      const pos = point.clone().addScaledVector(normal, side * offsetDist);

      objects.push({
        pos,
        scale: 1 + Math.random() * 2,
        type: mapId
      });
    }
    return objects;
  }, [trackSpline, mapId]);

  const edgeColor = mapId === 'night_city' ? '#00f0ff' : mapId === 'desert' ? '#f59e0b' : mapId === 'snow' ? '#38bdf8' : '#10b981';

  return (
    <group>
      {/* 1. Ground Plane */}
      <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2000, 2000]} />
        <meshStandardMaterial color={mapData.groundColor} roughness={0.95} />
      </mesh>

      {/* 2. Primary Flat Asphalt Track Ribbon Surface */}
      <mesh geometry={roadRibbonGeometry} receiveShadow>
        <meshStandardMaterial
          color={mapId === 'night_city' ? '#1e293b' : mapId === 'snow' ? '#334155' : '#1e293b'}
          roughness={mapId === 'night_city' ? 0.3 : 0.7}
          metalness={mapId === 'night_city' ? 0.4 : 0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Left and Right Glowing Edge Guardrails */}
      <mesh geometry={leftGuardrailGeo}>
        <meshBasicMaterial color={edgeColor} />
      </mesh>
      <mesh geometry={rightGuardrailGeo}>
        <meshBasicMaterial color={edgeColor} />
      </mesh>

      {/* 3. Start / Finish Line Gantry */}
      {checkpointPositions[0] && (
        <group position={checkpointPositions[0].pos}>
          {/* Gantry Pillars */}
          <mesh position={[-14, 6, 0]}>
            <boxGeometry args={[1, 12, 1]} />
            <meshStandardMaterial color="#0284c7" metalness={0.8} />
          </mesh>
          <mesh position={[14, 6, 0]}>
            <boxGeometry args={[1, 12, 1]} />
            <meshStandardMaterial color="#0284c7" metalness={0.8} />
          </mesh>
          {/* Top Banner */}
          <mesh position={[0, 12, 0]}>
            <boxGeometry args={[29, 2.5, 1]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Checkered Start Light */}
          <pointLight position={[0, 11, 0]} color="#00f0ff" intensity={15} distance={20} />
        </group>
      )}

      {/* 4. Checkpoint Speed Arches */}
      {checkpointPositions.slice(1).map((cp) => (
        <group key={cp.index} position={cp.pos}>
          <mesh position={[0, 5, 0]}>
            <torusGeometry args={[13, 0.4, 8, 24]} />
            <meshBasicMaterial color="#00f0ff" />
          </mesh>
          <pointLight position={[0, 5, 0]} color="#00f0ff" intensity={8} distance={15} />
        </group>
      ))}

      {/* 5. Environment Specific Scenery Meshes */}
      {sceneryObjects.map((obj, i) => (
        <group key={i} position={obj.pos} scale={[obj.scale, obj.scale, obj.scale]}>
          {mapId === 'night_city' && (
            // Neon Skyscraper
            <mesh position={[0, 25, 0]} castShadow>
              <boxGeometry args={[12, 50, 12]} />
              <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
            </mesh>
          )}

          {mapId === 'desert' && (
            // Desert Rock Pillar / Sand Dune
            <mesh position={[0, 8, 0]} castShadow>
              <coneGeometry args={[10, 20, 7]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>
          )}

          {mapId === 'snow' && (
            // Snow Pine Tree
            <mesh position={[0, 7, 0]} castShadow>
              <coneGeometry args={[5, 14, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.8} />
            </mesh>
          )}

          {mapId === 'forest' && (
            // Redwood Tree
            <group>
              <mesh position={[0, 12, 0]} castShadow>
                <cylinderGeometry args={[1.5, 2.2, 24, 8]} />
                <meshStandardMaterial color="#451a03" />
              </mesh>
              <mesh position={[0, 22, 0]} castShadow>
                <coneGeometry args={[8, 16, 8]} />
                <meshStandardMaterial color="#064e3b" />
              </mesh>
            </group>
          )}

          {mapId === 'city_highway' && (
            // Palm Tree
            <mesh position={[0, 9, 0]} castShadow>
              <cylinderGeometry args={[0.8, 1.2, 18, 8]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};
