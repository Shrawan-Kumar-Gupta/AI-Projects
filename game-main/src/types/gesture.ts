export type DetectedGesture = 
  | 'none'
  | 'steering_left'
  | 'steering_right'
  | 'accelerate'
  | 'brake'
  | 'reverse'
  | 'nitro'
  | 'drift'
  | 'pause'
  | 'resume'
  | 'restart'
  | 'change_camera'
  | 'headlights'
  | 'horn'
  | 'pinch_select';

export type GestureDetectionStatus = 'green' | 'yellow' | 'red';

export type CameraPipelineStage =
  | 'unrequested'
  | 'checking_support'
  | 'requesting_permission'
  | 'permission_denied'
  | 'connecting_camera'
  | 'loading_model'
  | 'camera_ready'
  | 'detecting_hand'
  | 'tracking_hand'
  | 'error';

export type CameraErrorCode =
  | 'BROWSER_UNSUPPORTED'
  | 'PERMISSION_DENIED'
  | 'NO_CAMERA_FOUND'
  | 'CAMERA_BUSY'
  | 'MEDIAPIPE_FAILED'
  | 'VIDEO_NOT_READY'
  | 'DISCONNECTED'
  | 'UNKNOWN_ERROR';

export interface CameraDevice {
  deviceId: string;
  label: string;
  groupId: string;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface HandLandmarksData {
  landmarks: Point3D[];
  worldLandmarks?: Point3D[];
  handness: 'Left' | 'Right';
  score: number;
}

export interface DebugOverlayMetrics {
  showDebugOverlay: boolean;
  renderFps: number;
  detectionFps: number;
  detectionLatencyMs: number;
  videoResolution: { width: number; height: number };
  mediaPipeDelegate: 'GPU' | 'CPU' | 'None';
  mediaPipeLoaded: boolean;
  detectedHandsCount: number;
  videoReadyState: number;
  videoCurrentTime: number;
  activeCameraLabel: string;
}

export interface GestureState {
  currentGesture: DetectedGesture;
  steeringValue: number; // -1.0 (full left) to +1.0 (full right)
  confidence: number; // 0.0 to 1.0
  isHandDetected: boolean;
  handPosition: { x: number; y: number; z: number };
  rawLandmarks: Point3D[];
  calibrationBaseline: {
    wristX: number;
    wristY: number;
    wristZ: number;
    handScale: number;
    rollAngle: number;
  } | null;
  status: GestureDetectionStatus;
  fps: number; // Render FPS
  detectionFps: number;
  
  // Pipeline State & Diagnostics
  cameraPipelineStage: CameraPipelineStage;
  cameraErrorCode: CameraErrorCode | null;
  cameraErrorMessage: string | null;
  webcamActive: boolean;
  webcamError: string | null;

  // Devices & Selection
  availableCameraDevices: CameraDevice[];
  selectedCameraDeviceId: string | null;

  // Debug Metrics
  debugMetrics: DebugOverlayMetrics;
}

export interface ControlInputs {
  steering: number; // -1.0 to 1.0
  throttle: number; // 0.0 to 1.0
  brake: number; // 0.0 to 1.0
  reverse: boolean;
  nitro: boolean;
  drift: boolean;
  horn: boolean;
  headlights: boolean;
  changeCameraTrigger: boolean;
  pauseTrigger: boolean;
  restartTrigger: boolean;
}
