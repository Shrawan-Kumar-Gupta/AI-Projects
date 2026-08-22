import { useCallback, useEffect } from 'react';
import { webcamManager } from '../services/gesture/webcamManager';
import { useGestureStore } from '../stores/useGestureStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { logGesturePipeline } from '../utils/logger';

export function useWebcam() {
  const {
    setPipelineStage,
    setCameraDevices,
    setSelectedCameraDeviceId,
    selectedCameraDeviceId,
    cameraPipelineStage,
    cameraErrorCode,
    cameraErrorMessage
  } = useGestureStore();

  const { updateSettings } = useSettingsStore();

  const refreshDevices = useCallback(async () => {
    const videoDevices = await webcamManager.enumerateVideoDevices();
    setCameraDevices(videoDevices);
    return videoDevices;
  }, [setCameraDevices]);

  const startWebcam = useCallback(async (videoElement: HTMLVideoElement | null, deviceIdOverride?: string | null) => {
    if (!videoElement) {
      logGesturePipeline('startWebcam called with null videoElement', null, 'warn');
      return false;
    }

    const deviceToUse = deviceIdOverride !== undefined ? deviceIdOverride : selectedCameraDeviceId;

    const result = await webcamManager.startCamera(
      videoElement,
      deviceToUse,
      (stage, errorCode, errorMsg) => {
        setPipelineStage(stage, errorCode, errorMsg);
      }
    );

    if (result.success) {
      const activeId = webcamManager.getActiveDeviceId();
      if (activeId) {
        setSelectedCameraDeviceId(activeId);
        updateSettings({ selectedCameraDeviceId: activeId });
      }

      // Re-enumerate devices so labels are populated after permission grant
      await refreshDevices();
      return true;
    }

    return false;
  }, [selectedCameraDeviceId, setPipelineStage, setSelectedCameraDeviceId, updateSettings, refreshDevices]);

  const stopWebcam = useCallback(() => {
    webcamManager.stopCamera();
    setPipelineStage('unrequested');
  }, [setPipelineStage]);

  const switchCameraDevice = useCallback(async (videoElement: HTMLVideoElement | null, newDeviceId: string) => {
    logGesturePipeline('Switching camera device to:', newDeviceId);
    setSelectedCameraDeviceId(newDeviceId);
    updateSettings({ selectedCameraDeviceId: newDeviceId });
    return await startWebcam(videoElement, newDeviceId);
  }, [startWebcam, setSelectedCameraDeviceId, updateSettings]);

  useEffect(() => {
    refreshDevices();
  }, [refreshDevices]);

  return {
    startWebcam,
    stopWebcam,
    switchCameraDevice,
    refreshDevices,
    pipelineStage: cameraPipelineStage,
    errorCode: cameraErrorCode,
    errorMessage: cameraErrorMessage
  };
}
