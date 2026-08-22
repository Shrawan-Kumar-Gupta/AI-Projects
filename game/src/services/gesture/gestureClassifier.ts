import { Point3D, DetectedGesture, GestureState } from '../../types/gesture';

export interface ClassificationResult {
  gesture: DetectedGesture;
  steering: number; // -1.0 to 1.0
  confidence: number;
  rawLandmarks: Point3D[];
}

export class GestureClassifier {
  private prevWristX: number = 0.5;
  private prevSteering: number = 0;
  private smoothedSteering: number = 0;
  private waveHistory: { x: number; time: number }[] = [];
  private gestureHistory: DetectedGesture[] = [];

  public classify(
    landmarks: Point3D[],
    calibrationBaseline: GestureState['calibrationBaseline'],
    sensitivity: number = 1.2,
    smoothingFactor: number = 0.3
  ): ClassificationResult {
    if (!landmarks || landmarks.length < 21) {
      return {
        gesture: 'none',
        steering: 0,
        confidence: 0,
        rawLandmarks: []
      };
    }

    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexMcp = landmarks[5];
    const indexPip = landmarks[6];
    const indexTip = landmarks[8];
    const middlePip = landmarks[10];
    const middleTip = landmarks[12];
    const ringPip = landmarks[14];
    const ringTip = landmarks[16];
    const pinkyPip = landmarks[18];
    const pinkyTip = landmarks[20];

    // Distance helper
    const dist = (p1: Point3D, p2: Point3D) =>
      Math.hypot(p1.x - p2.x, p1.y - p2.y, p1.z - p2.z);

    // Hand scale reference (wrist to index MCP distance)
    const handScale = dist(wrist, indexMcp) || 0.1;

    // Check individual finger extensions relative to wrist and PIP joints
    const isIndexExtended = dist(indexTip, wrist) > dist(indexPip, wrist) * 1.15;
    const isMiddleExtended = dist(middleTip, wrist) > dist(middlePip, wrist) * 1.15;
    const isRingExtended = dist(ringTip, wrist) > dist(ringPip, wrist) * 1.15;
    const isPinkyExtended = dist(pinkyTip, wrist) > dist(pinkyPip, wrist) * 1.15;

    // Thumb extension check
    const isThumbExtended = dist(thumbTip, indexMcp) > handScale * 0.8;

    const extendedCount =
      (isIndexExtended ? 1 : 0) +
      (isMiddleExtended ? 1 : 0) +
      (isRingExtended ? 1 : 0) +
      (isPinkyExtended ? 1 : 0) +
      (isThumbExtended ? 1 : 0);

    // Calculate Steering value
    const baselineX = calibrationBaseline ? calibrationBaseline.wristX : 0.5;
    const rawXDiff = (wrist.x - baselineX) * sensitivity;

    // Deadzone check
    let targetSteering = 0;
    if (Math.abs(rawXDiff) > 0.04) {
      targetSteering = Math.sign(rawXDiff) * Math.min(1.0, (Math.abs(rawXDiff) - 0.04) * 3.5);
    }

    // Exponential smoothing for zero-jitter steering
    this.smoothedSteering = this.smoothedSteering * (1 - smoothingFactor) + targetSteering * smoothingFactor;
    if (Math.abs(this.smoothedSteering) < 0.02) this.smoothedSteering = 0;

    // Gesture Pattern Matching
    let detectedGesture: DetectedGesture = 'none';
    let confidence = 0.95;

    const pinchDistance = dist(thumbTip, indexTip) / handScale;

    // 1. Pinch Select (Thumb tip + Index tip very close)
    if (pinchDistance < 0.28) {
      detectedGesture = 'pinch_select';
      confidence = 0.98;
    }
    // 2. Horn (Point index finger upward, others folded)
    else if (isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended && !isThumbExtended) {
      detectedGesture = 'horn';
      confidence = 0.96;
    }
    // 3. Toggle Headlights (Pinky finger extended only)
    else if (!isIndexExtended && !isMiddleExtended && !isRingExtended && isPinkyExtended) {
      detectedGesture = 'headlights';
      confidence = 0.95;
    }
    // 4. Nitro Boost (Thumbs up: Thumb tip significantly above wrist, other fingers folded)
    else if (isThumbExtended && thumbTip.y < wrist.y - handScale * 0.6 && !isIndexExtended && !isMiddleExtended && !isRingExtended) {
      detectedGesture = 'nitro';
      confidence = 0.96;
    }
    // 5. Reverse (Thumb pointing down)
    else if (isThumbExtended && thumbTip.y > wrist.y + handScale * 0.6 && !isIndexExtended && !isMiddleExtended) {
      detectedGesture = 'reverse';
      confidence = 0.94;
    }
    // 6. Peace Sign / Drift (Index & Middle extended, Ring & Pinky folded)
    else if (isIndexExtended && isMiddleExtended && !isRingExtended && !isPinkyExtended) {
      detectedGesture = 'drift';
      confidence = 0.97;
    }
    // 7. Change Camera (Exactly 3 fingers: Index, Middle, Ring extended)
    else if (isIndexExtended && isMiddleExtended && isRingExtended && !isPinkyExtended) {
      detectedGesture = 'change_camera';
      confidence = 0.95;
    }
    // 8. Brake / Closed Fist (All main fingers folded)
    else if (!isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended && extendedCount <= 1) {
      detectedGesture = 'brake';
      confidence = 0.98;
    }
    // 9. Accelerate (Open Palm: 4 or 5 fingers extended)
    else if (extendedCount >= 4) {
      // Check steering orientation
      if (this.smoothedSteering < -0.25) {
        detectedGesture = 'steering_left';
      } else if (this.smoothedSteering > 0.25) {
        detectedGesture = 'steering_right';
      } else {
        detectedGesture = 'accelerate';
      }
      confidence = 0.98;
    } else {
      if (this.smoothedSteering < -0.2) detectedGesture = 'steering_left';
      else if (this.smoothedSteering > 0.2) detectedGesture = 'steering_right';
      else detectedGesture = 'none';
    }

    // Rapid hand wave detector (for restart)
    const now = Date.now();
    this.waveHistory.push({ x: wrist.x, time: now });
    this.waveHistory = this.waveHistory.filter((item) => now - item.time < 800);

    if (this.waveHistory.length > 8) {
      let directionChanges = 0;
      for (let i = 2; i < this.waveHistory.length; i++) {
        const v1 = this.waveHistory[i - 1].x - this.waveHistory[i - 2].x;
        const v2 = this.waveHistory[i].x - this.waveHistory[i - 1].x;
        if (v1 * v2 < -0.002) {
          directionChanges++;
        }
      }
      if (directionChanges >= 3) {
        detectedGesture = 'restart';
      }
    }

    // Temporal smoothing for gesture stability
    this.gestureHistory.push(detectedGesture);
    if (this.gestureHistory.length > 5) this.gestureHistory.shift();

    // Mode filter (most frequent gesture in last 5 frames)
    const gestureCounts: Record<string, number> = {};
    for (const g of this.gestureHistory) {
      gestureCounts[g] = (gestureCounts[g] || 0) + 1;
    }
    let dominantGesture: DetectedGesture = detectedGesture;
    let maxCount = 0;
    for (const [g, count] of Object.entries(gestureCounts)) {
      if (count > maxCount) {
        maxCount = count;
        dominantGesture = g as DetectedGesture;
      }
    }

    return {
      gesture: dominantGesture,
      steering: this.smoothedSteering,
      confidence,
      rawLandmarks: landmarks
    };
  }

  public reset() {
    this.smoothedSteering = 0;
    this.waveHistory = [];
    this.gestureHistory = [];
  }
}

export const gestureClassifier = new GestureClassifier();
