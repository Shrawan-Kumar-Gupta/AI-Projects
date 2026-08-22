import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { Point3D } from '../../types/gesture';
import { logGesturePipeline } from '../../utils/logger';

export interface HandDetectionResult {
  landmarks: Point3D[];
  handness: 'Left' | 'Right';
  score: number;
  latencyMs: number;
}

export class HandDetectorService {
  private handLandmarker: HandLandmarker | null = null;
  private isInitializing = false;
  private isReady = false;
  private activeDelegate: 'GPU' | 'CPU' | 'None' = 'None';
  private lastVideoTime = -1;
  private lastDetectTimestamp = 0;

  public async initialize(): Promise<{ success: boolean; delegate: 'GPU' | 'CPU' | 'None'; error?: string }> {
    if (this.isReady && this.handLandmarker) {
      return { success: true, delegate: this.activeDelegate };
    }
    if (this.isInitializing) {
      return { success: false, delegate: 'None', error: 'Initialization already in progress' };
    }

    this.isInitializing = true;
    logGesturePipeline('MediaPipe Loading...', 'Fetching vision tasks WASM files');

    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );

      // Try GPU delegate first for 60 FPS performance
      try {
        logGesturePipeline('MediaPipe Creating HandLandmarker (GPU)...');
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU'
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.6
        });

        this.isReady = true;
        this.isInitializing = false;
        this.activeDelegate = 'GPU';
        logGesturePipeline('HandLandmarker Ready', 'GPU delegate active');
        return { success: true, delegate: 'GPU' };
      } catch (gpuErr) {
        logGesturePipeline('GPU Delegate failed, retrying with CPU delegate...', gpuErr, 'warn');

        // CPU Delegate Fallback
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU'
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.6
        });

        this.isReady = true;
        this.isInitializing = false;
        this.activeDelegate = 'CPU';
        logGesturePipeline('HandLandmarker Ready', 'CPU delegate fallback active');
        return { success: true, delegate: 'CPU' };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load MediaPipe WASM or HandLandmarker model';
      logGesturePipeline('MediaPipe Failed to initialize', msg, 'error');
      this.isInitializing = false;
      this.isReady = false;
      this.activeDelegate = 'None';
      return { success: false, delegate: 'None', error: msg };
    }
  }

  public detectHand(video: HTMLVideoElement): HandDetectionResult | null {
    if (!this.isReady || !this.handLandmarker || !video || video.readyState < 2) {
      return null;
    }

    try {
      const now = performance.now();
      // Ensure strictly monotonically increasing timestamp for MediaPipe
      const timestamp = now > this.lastDetectTimestamp ? now : this.lastDetectTimestamp + 1;
      this.lastDetectTimestamp = timestamp;

      if (video.currentTime !== this.lastVideoTime) {
        this.lastVideoTime = video.currentTime;
        const startTime = performance.now();

        const results = this.handLandmarker.detectForVideo(video, timestamp);
        const latencyMs = performance.now() - startTime;

        if (results.landmarks && results.landmarks.length > 0 && results.landmarks[0].length >= 21) {
          const landmarks: Point3D[] = results.landmarks[0].map((lm) => ({
            x: lm.x,
            y: lm.y,
            z: lm.z
          }));

          const handness = results.handednesses && results.handednesses.length > 0
            ? (results.handednesses[0][0].categoryName as 'Left' | 'Right')
            : 'Right';

          const score = results.handednesses && results.handednesses.length > 0
            ? results.handednesses[0][0].score
            : 0.95;

          return {
            landmarks,
            handness,
            score,
            latencyMs
          };
        }
      }
    } catch (err) {
      // Gracefully catch frame dropped
    }

    return null;
  }

  public getReadyState(): boolean {
    return this.isReady;
  }

  public getActiveDelegate(): 'GPU' | 'CPU' | 'None' {
    return this.activeDelegate;
  }

  public reset() {
    this.lastVideoTime = -1;
    this.lastDetectTimestamp = 0;
  }
}

export const handDetectorService = new HandDetectorService();
