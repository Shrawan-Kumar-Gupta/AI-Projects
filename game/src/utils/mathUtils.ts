import * as THREE from 'three';

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * Math.max(0, Math.min(1, t));
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// Generates a CatmullRomCurve3 loop for race tracks
export function createTrackSpline(points: Array<[number, number, number]>): THREE.CatmullRomCurve3 {
  const vectorPoints = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  return new THREE.CatmullRomCurve3(vectorPoints, true, 'catmullrom', 0.5);
}
