import { create } from 'zustand';
import {
  GestureState,
  DetectedGesture,
  GestureDetectionStatus,
  CameraPipelineStage,
  CameraErrorCode,
  CameraDevice,
  Point3D,
  DebugOverlayMetrics
} from '../types/gesture';

interface GestureStoreActions {
  setGestureState: (state: Partial<GestureState>) => void;
  setCurrentGesture: (gesture: DetectedGesture, confidence: number) => void;
  setSteering: (steering: number) => void;
  setCalibration: (baseline: GestureState['calibrationBaseline']) => void;
  setStatus: (status: GestureDetectionStatus) => void;
  setPipelineStage: (stage: CameraPipelineStage, errorCode?: CameraErrorCode | null, errorMessage?: string | null) => void;
  setCameraDevices: (devices: CameraDevice[], selectedId?: string | null) => void;
  setSelectedCameraDeviceId: (deviceId: string | null) => void;
  updateDebugMetrics: (metrics: Partial<DebugOverlayMetrics>) => void;
  setRawLandmarks: (landmarks: Point3D[]) => void;
  resetGesture: () => void;
}

const initialDebugMetrics: DebugOverlayMetrics = {
  showDebugOverlay: false,
  renderFps: 0,
  detectionFps: 0,
  detectionLatencyMs: 0,
  videoResolution: { width: 0, height: 0 },
  mediaPipeDelegate: 'None',
  mediaPipeLoaded: false,
  detectedHandsCount: 0,
  videoReadyState: 0,
  videoCurrentTime: 0,
  activeCameraLabel: 'None'
};

export const useGestureStore = create<GestureState & GestureStoreActions>((set) => ({
  currentGesture: 'none',
  steeringValue: 0,
  confidence: 0,
  isHandDetected: false,
  handPosition: { x: 0, y: 0, z: 0 },
  rawLandmarks: [],
  calibrationBaseline: null,
  status: 'yellow',
  fps: 0,
  detectionFps: 0,

  cameraPipelineStage: 'unrequested',
  cameraErrorCode: null,
  cameraErrorMessage: null,
  webcamActive: false,
  webcamError: null,

  availableCameraDevices: [],
  selectedCameraDeviceId: null,

  debugMetrics: initialDebugMetrics,

  setGestureState: (newState) => set((state) => ({ ...state, ...newState })),
  
  setCurrentGesture: (gesture, confidence) => set({
    currentGesture: gesture,
    confidence
  }),

  setSteering: (steeringValue) => set({ steeringValue }),

  setCalibration: (calibrationBaseline) => set({ calibrationBaseline }),

  setStatus: (status) => set({ status }),

  setPipelineStage: (cameraPipelineStage, cameraErrorCode = null, cameraErrorMessage = null) => set({
    cameraPipelineStage,
    cameraErrorCode,
    cameraErrorMessage,
    webcamError: cameraErrorMessage,
    webcamActive: cameraPipelineStage === 'camera_ready' || cameraPipelineStage === 'detecting_hand' || cameraPipelineStage === 'tracking_hand'
  }),

  setCameraDevices: (availableCameraDevices, selectedCameraDeviceId) => set((state) => ({
    availableCameraDevices,
    selectedCameraDeviceId: selectedCameraDeviceId !== undefined ? selectedCameraDeviceId : state.selectedCameraDeviceId
  })),

  setSelectedCameraDeviceId: (selectedCameraDeviceId) => set({ selectedCameraDeviceId }),

  updateDebugMetrics: (metrics) => set((state) => ({
    debugMetrics: { ...state.debugMetrics, ...metrics }
  })),

  setRawLandmarks: (rawLandmarks) => set({ rawLandmarks }),

  resetGesture: () => set({
    currentGesture: 'none',
    steeringValue: 0,
    confidence: 0,
    isHandDetected: false,
    rawLandmarks: [],
    status: 'yellow'
  })
}));
