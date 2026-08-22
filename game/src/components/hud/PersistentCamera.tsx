import React, { useEffect, useRef, useCallback } from 'react';
import { useGestureStore } from '../../stores/useGestureStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { handDetectorService } from '../../services/gesture/handDetector';
import { gestureClassifier } from '../../services/gesture/gestureClassifier';
import { useWebcam } from '../../hooks/useWebcam';
import { logGesturePipeline } from '../../utils/logger';

export const PersistentCamera: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const requestRef = useRef<number | null>(null);

  // Store actions & state
  const {
    calibrationBaseline,
    setGestureState,
    setCurrentGesture,
    setSteering,
    setPipelineStage,
    updateDebugMetrics,
    setRawLandmarks,
    cameraPipelineStage,
    selectedCameraDeviceId,
    availableCameraDevices
  } = useGestureStore();

  const { gestureSensitivity, gestureSmoothing } = useSettingsStore();
  const { startWebcam, refreshDevices } = useWebcam();

  // Diagnostics counters
  const lastRenderTimeRef = useRef<number>(performance.now());
  const renderFrameCountRef = useRef<number>(0);
  const detectFrameCountRef = useRef<number>(0);
  const lastFpsCalcTimeRef = useRef<number>(performance.now());
  const prevHandDetectedRef = useRef<boolean>(false);
  const prevGestureRef = useRef<string>('none');

  // Boot sequence: Initialize MediaPipe -> Request Camera -> Start Detection Loop
  const initPipeline = useCallback(async () => {
    logGesturePipeline('Starting Full Gesture Pipeline Boot Sequence...');

    // Stage 1: MediaPipe Loading
    setPipelineStage('loading_model');
    const mpResult = await handDetectorService.initialize();

    if (!mpResult.success) {
      setPipelineStage('error', 'MEDIAPIPE_FAILED', mpResult.error || 'Failed to initialize MediaPipe model');
      updateDebugMetrics({ mediaPipeLoaded: false, mediaPipeDelegate: 'None' });
      return;
    }

    updateDebugMetrics({
      mediaPipeLoaded: true,
      mediaPipeDelegate: mpResult.delegate
    });

    logGesturePipeline('MediaPipe Initialized Successfully', { delegate: mpResult.delegate });

    // Stage 2: Camera Request & Stream Setup
    if (videoRef.current) {
      const camSuccess = await startWebcam(videoRef.current);
      if (camSuccess) {
        setPipelineStage('camera_ready');
        logGesturePipeline('Pipeline Ready for Hand Detection');
      }
    }
  }, [setPipelineStage, updateDebugMetrics, startWebcam]);

  // Boot on mount
  useEffect(() => {
    initPipeline();
    refreshDevices();
  }, [initPipeline, refreshDevices]);

  // Main Detection Loop
  useEffect(() => {
    const processFrame = () => {
      const now = performance.now();

      // Calculate Render FPS
      renderFrameCountRef.current++;
      const timeSinceFpsCalc = now - lastFpsCalcTimeRef.current;

      if (timeSinceFpsCalc >= 1000) {
        const renderFps = Math.round((renderFrameCountRef.current * 1000) / timeSinceFpsCalc);
        const detectionFps = Math.round((detectFrameCountRef.current * 1000) / timeSinceFpsCalc);

        setGestureState({ fps: renderFps, detectionFps });
        updateDebugMetrics({ renderFps, detectionFps });

        renderFrameCountRef.current = 0;
        detectFrameCountRef.current = 0;
        lastFpsCalcTimeRef.current = now;
      }

      const video = videoRef.current;

      if (video) {
        // Update debug video state
        const activeLabel = availableCameraDevices.find((d) => d.deviceId === selectedCameraDeviceId)?.label
          || (video.srcObject as MediaStream)?.getVideoTracks()[0]?.label
          || 'Webcam';

        updateDebugMetrics({
          videoReadyState: video.readyState,
          videoCurrentTime: video.currentTime,
          videoResolution: { width: video.videoWidth || 0, height: video.videoHeight || 0 },
          activeCameraLabel: activeLabel
        });

        // Run hand detection ONLY when video is ready
        if (video.readyState >= 2 && !video.paused && !video.ended) {
          const detectionResult = handDetectorService.detectHand(video);

          if (detectionResult && detectionResult.landmarks.length >= 21) {
            detectFrameCountRef.current++;

            const landmarks = detectionResult.landmarks;
            const classifyResult = gestureClassifier.classify(
              landmarks,
              calibrationBaseline,
              gestureSensitivity,
              gestureSmoothing
            );

            setRawLandmarks(landmarks);
            setGestureState({
              isHandDetected: true,
              handPosition: { x: landmarks[0].x, y: landmarks[0].y, z: landmarks[0].z },
              status: 'green'
            });

            setCurrentGesture(classifyResult.gesture, classifyResult.confidence);
            setSteering(classifyResult.steering);
            setPipelineStage('tracking_hand');

            updateDebugMetrics({
              detectionLatencyMs: Math.round(detectionResult.latencyMs),
              detectedHandsCount: 1
            });

            // Log state transitions
            if (!prevHandDetectedRef.current) {
              logGesturePipeline('Hand Found', { landmarksCount: landmarks.length, score: detectionResult.score });
              prevHandDetectedRef.current = true;
            }

            if (classifyResult.gesture !== prevGestureRef.current) {
              logGesturePipeline(`Gesture Detected: ${classifyResult.gesture}`, { confidence: classifyResult.confidence });
              prevGestureRef.current = classifyResult.gesture;
            }
          } else {
            // Hand lost or not in frame
            if (prevHandDetectedRef.current) {
              logGesturePipeline('Hand Lost');
              prevHandDetectedRef.current = false;
              prevGestureRef.current = 'none';
            }

            setRawLandmarks([]);
            setGestureState({
              isHandDetected: false,
              status: 'yellow'
            });

            setCurrentGesture('none', 0);
            setSteering(0);

            if (cameraPipelineStage === 'tracking_hand' || cameraPipelineStage === 'camera_ready') {
              setPipelineStage('detecting_hand');
            }

            updateDebugMetrics({
              detectedHandsCount: 0,
              detectionLatencyMs: 0
            });
          }
        }
      }

      requestRef.current = requestAnimationFrame(processFrame);
    };

    requestRef.current = requestAnimationFrame(processFrame);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [
    calibrationBaseline,
    gestureSensitivity,
    gestureSmoothing,
    setCurrentGesture,
    setGestureState,
    setPipelineStage,
    setRawLandmarks,
    setSteering,
    updateDebugMetrics,
    cameraPipelineStage,
    availableCameraDevices,
    selectedCameraDeviceId
  ]);

  return (
    <div id="persistent-camera-container" className="fixed top-0 left-0 w-1 h-1 opacity-0 pointer-events-none overflow-hidden z-0">
      <video
        ref={videoRef}
        id="persistent-webcam-video"
        playsInline
        muted
        autoPlay
        className="w-full h-full object-cover"
      />
    </div>
  );
};
