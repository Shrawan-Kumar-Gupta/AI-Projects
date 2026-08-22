import React, { useEffect, useRef, useState } from 'react';
import { Camera as CameraIcon, CameraOff, RefreshCw, Shield, Sliders, Zap, Scan, Hand, Cpu } from 'lucide-react';

interface CameraHUDProps {
  isMirrored: boolean;
  brightness: number;
  isBackgroundBlurred: boolean;
  onTrackGesture: (state: {
    handX: number;
    handY: number;
    handZ: number;
    isPinching: boolean;
    isGrabbing: boolean;
    gestureName: string;
    wristRotation?: number;
    confidence?: number;
    twoHandDistance?: number | null;
    isTwoHands?: boolean;
  }) => void;
  onSwipe: (direction: 'left' | 'right') => void;
  onPushPull: (action: 'push' | 'pull') => void;
  onTriggerCommand?: (command: string, args?: any) => void;
}

export default function CameraHUD({
  isMirrored,
  brightness,
  isBackgroundBlurred,
  onTrackGesture,
  onSwipe,
  onPushPull,
  onTriggerCommand,
}: CameraHUDProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [fps, setFps] = useState<number>(60);
  const [isMediaPipeLoaded, setIsMediaPipeLoaded] = useState(false);
  const [systemAlert, setSystemAlert] = useState<string>('INIT_NEURAL_CORE');
  const [trackingConfidence, setTrackingConfidence] = useState<number>(0);
  const [detectedGestureName, setDetectedGestureName] = useState<string>('SCANNING...');

  // 1. Script availability check loop
  useEffect(() => {
    const checkLoaded = setInterval(() => {
      if ((window as any).Hands && (window as any).Camera) {
        setIsMediaPipeLoaded(true);
        setSystemAlert('NEURAL_GRID_STABLE');
        clearInterval(checkLoaded);
      }
    }, 250);
    return () => clearInterval(checkLoaded);
  }, []);

  // 2. Request camera and stream setup
  useEffect(() => {
    let active = true;

    async function enableWebcam() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, frameRate: { ideal: 30 } },
          audio: false,
        });
        if (active) {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(e => console.log("Video play error:", e));
          }
          streamRef.current = stream;
          setHasPermission(true);
        }
      } catch (err) {
        console.error('Camera access denied:', err);
        if (active) {
          setHasPermission(false);
          setSystemAlert('FALLBACK_GRID_ACTIVE');
        }
      }
    }

    enableWebcam();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // --- Real-Time Computer Vision & Hand Landmark Tracking Ref states ---
  const lastPinchState = useRef<boolean>(false);
  const lastPinchTime = useRef<number>(0);
  const lastDoublePinchTime = useRef<number>(0);

  const lastPalmX = useRef<number | null>(null);
  const lastPalmTime = useRef<number | null>(null);
  const lastSwipeTriggerTime = useRef<number>(0);

  const lastPalmSize = useRef<number | null>(null);
  const lastPushPullTriggerTime = useRef<number>(0);

  const lastTwoHandsDist = useRef<number | null>(null);
  const lastZoomTriggerTime = useRef<number>(0);

  // Circle motion tracking
  const palmHistory = useRef<{ x: number; y: number; t: number }[]>([]);
  const lastCircleTime = useRef<number>(0);

  // Wave motion tracking
  const lastDirX = useRef<number>(0);
  const directionChanges = useRef<number[]>([]);
  const lastWaveTime = useRef<number>(0);

  // Frame rate counters
  const lastFpsTime = useRef<number>(performance.now());
  const frameCount = useRef<number>(0);

  // Smoothing refs for jitter reduction
  const smoothedX = useRef<number>(0);
  const smoothedY = useRef<number>(0);
  const smoothedZ = useRef<number>(0.5);

  // Landmark history for smoothing
  const smoothedHandLandmarks0 = useRef<any[]>([]);
  const smoothedHandLandmarks1 = useRef<any[]>([]);
  const isFirstFrameHand0 = useRef<boolean>(true);
  const isFirstFrameHand1 = useRef<boolean>(true);

  // Gesture state machine refs
  const lastRawGestureName = useRef<string>('');
  const consecutiveGestureCount = useRef<number>(0);
  const activeConfirmedGesture = useRef<string>('open_hand');

  // 3. Setup MediaPipe hands loop
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !hasPermission || !isMediaPipeLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions to match display bounding client rect
    const resizeCanvas = () => {
      const rect = video.getBoundingClientRect();
      canvas.width = rect.width || 640;
      canvas.height = rect.height || 480;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const HandsClass = (window as any).Hands;
    const CameraClass = (window as any).Camera;

    const hands = new HandsClass({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    const getDistance3D = (p1: any, p2: any) => {
      return Math.hypot(p1.x - p2.x, p1.y - p2.y, p1.z - p2.z);
    };

    // Connections map to draw beautiful holographic hand skeletons
    const CONNECTIONS = [
      [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8], // Index
      [5, 9], [9, 10], [10, 11], [11, 12], // Middle
      [9, 13], [13, 14], [14, 15], [15, 16], // Ring
      [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
      [0, 17], // Palm base
    ];

    hands.onResults((results: any) => {
      // Calculate real tracking FPS
      const now = performance.now();
      frameCount.current++;
      if (now - lastFpsTime.current >= 1000) {
        setFps(Math.round((frameCount.current * 1000) / (now - lastFpsTime.current)));
        frameCount.current = 0;
        lastFpsTime.current = now;
      }

      // Clear skeleton drawings from previous frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
        setTrackingConfidence(0);
        setDetectedGestureName('SCANNING CORE...');
        isFirstFrameHand0.current = true;
        isFirstFrameHand1.current = true;
        
        // Notify parent that hand has left frame gracefully to prevent sudden jumps
        onTrackGesture({
          handX: smoothedX.current,
          handY: smoothedY.current,
          handZ: smoothedZ.current,
          isPinching: false,
          isGrabbing: false,
          gestureName: 'none',
        });
        return;
      }

      const numHands = results.multiHandLandmarks.length;

      // --- Landmark Filtering & Temporal Smoothing ---
      // Apply adaptive velocity-based exponential moving average (EMA)
      const smoothedMultiHandLandmarks = results.multiHandLandmarks.map((hand: any[], handIdx: number) => {
        const isFirst = handIdx === 0 ? isFirstFrameHand0 : isFirstFrameHand1;
        const smoothedRef = handIdx === 0 ? smoothedHandLandmarks0 : smoothedHandLandmarks1;
        
        if (isFirst.current || smoothedRef.current.length !== hand.length) {
          smoothedRef.current = hand.map(p => ({ x: p.x, y: p.y, z: p.z }));
          isFirst.current = false;
          return smoothedRef.current;
        }
        
        smoothedRef.current = hand.map((p, idx) => {
          const prev = smoothedRef.current[idx];
          if (!prev) return { x: p.x, y: p.y, z: p.z };
          const dx = p.x - prev.x;
          const dy = p.y - prev.y;
          const dz = p.z - prev.z;
          const dist = Math.hypot(dx, dy, dz);
          
          const minAlpha = 0.08;
          const maxAlpha = 0.85;
          const speedScale = 14.0;
          const alpha = Math.min(maxAlpha, minAlpha + dist * speedScale);
          
          return {
            x: prev.x + alpha * dx,
            y: prev.y + alpha * dy,
            z: prev.z + alpha * dz,
          };
        });
        
        return smoothedRef.current;
      });

      // Use smoothed landmarks for gesture analysis and canvas skeleton rendering
      const landmarks = smoothedMultiHandLandmarks[0];
      const firstHandedness = results.multiHandedness?.[0];
      const confidence = firstHandedness?.score ?? 0.95;
      const isRightHand = firstHandedness?.label === 'Right';
      setTrackingConfidence(Math.round(confidence * 100));

      // Two-hand proximity zoom calculations (using smoothed joint landmarks)
      let isTwoHands = false;
      let twoHandDistance: number | null = null;

      if (numHands === 2) {
        isTwoHands = true;
        const h1 = smoothedMultiHandLandmarks[0][9]; // middle MCP
        const h2 = smoothedMultiHandLandmarks[1][9];
        // 3D Euclidean distance between middle MCPs of both hands
        twoHandDistance = Math.hypot(h1.x - h2.x, h1.y - h2.y, h1.z - h2.z);

        if (lastTwoHandsDist.current !== null && now - lastZoomTriggerTime.current > 150) {
          const ratio = twoHandDistance / lastTwoHandsDist.current;
          if (ratio > 1.02) {
            setSystemAlert('PINCH_ZOOM_OUT_EXPAND');
            lastZoomTriggerTime.current = now;
          } else if (ratio < 0.98) {
            setSystemAlert('PINCH_ZOOM_IN_COMPRESS');
            lastZoomTriggerTime.current = now;
          }
        }
        lastTwoHandsDist.current = twoHandDistance;
      } else {
        lastTwoHandsDist.current = null;
      }

      // --- Precise Feature Analysis and Euclidean Distance Metrics ---
      const wrist = landmarks[0];
      const knuckleMiddle = landmarks[9];
      const palmSize = Math.hypot(wrist.x - knuckleMiddle.x, wrist.y - knuckleMiddle.y);

      // Robust finger extension checks based on relative distance to wrist
      const isIndexExt = getDistance3D(landmarks[8], wrist) > getDistance3D(landmarks[6], wrist) * 1.05;
      const isMiddleExt = getDistance3D(landmarks[12], wrist) > getDistance3D(landmarks[10], wrist) * 1.05;
      const isRingExt = getDistance3D(landmarks[16], wrist) > getDistance3D(landmarks[14], wrist) * 1.05;
      const isPinkyExt = getDistance3D(landmarks[20], wrist) > getDistance3D(landmarks[18], wrist) * 1.05;
      
      // Thumb is extended if its tip (4) is far from the index MCP (5)
      const isThumbExt = getDistance3D(landmarks[4], landmarks[5]) > palmSize * 0.72;

      const extCount = (isIndexExt ? 1 : 0) + (isMiddleExt ? 1 : 0) + (isRingExt ? 1 : 0) + (isPinkyExt ? 1 : 0);

      // Core pinch states
      const indexThumbDist = getDistance3D(landmarks[4], landmarks[8]);
      const isPinching = indexThumbDist < palmSize * 0.35 && extCount === 0;

      let gesture = 'hover'; // Default fallback

      // --- Multi-class Heuristic Gesture Classifier ---
      if (extCount === 0 && !isThumbExt) {
        gesture = 'closed_fist';
        if (onTriggerCommand) onTriggerCommand('assemble'); // Freeze or assemble action
      } else if (isThumbExt && extCount === 0 && landmarks[4].y < landmarks[2].y) {
        gesture = 'thumbs_up';
        if (now - lastSwipeTriggerTime.current > 1800) {
          if (onTriggerCommand) onTriggerCommand('reset');
          setSystemAlert('SYS_COORDS_RECALIBRATED');
          lastSwipeTriggerTime.current = now;
        }
      } else if (isIndexExt && isMiddleExt && extCount === 2 && !isRingExt && !isPinkyExt && !isThumbExt) {
        gesture = 'peace_sign';
        if (now - lastSwipeTriggerTime.current > 2000) {
          if (onTriggerCommand) onTriggerCommand('screenshot');
          setSystemAlert('SNAP_ARCHIVE_SAVED');
          lastSwipeTriggerTime.current = now;
        }
      } else if (isIndexExt && extCount === 1 && !isMiddleExt && !isRingExt && !isPinkyExt) {
        gesture = 'index_pointer';
      } else if (isPinching) {
        gesture = 'pinch_zoom';
      } else if (extCount >= 3) {
        gesture = 'open_hand';
      }

      // --- High Confidence Filter and State Machine Debouncer (Hysteresis) ---
      // Skip updates if confidence is below configurable threshold to avoid false positives
      if (confidence >= 0.85) {
        if (gesture === lastRawGestureName.current) {
          consecutiveGestureCount.current++;
        } else {
          lastRawGestureName.current = gesture;
          consecutiveGestureCount.current = 1;
        }

        // Require 3 consecutive frames (approx 100ms) to confirm transition
        if (consecutiveGestureCount.current >= 3 && activeConfirmedGesture.current !== gesture) {
          const oldGesture = activeConfirmedGesture.current;
          activeConfirmedGesture.current = gesture;
          
          // Trigger voice feedback and logs
          if (oldGesture === 'open_hand' && (gesture === 'closed_fist' || gesture === 'pinch_zoom')) {
            setSystemAlert('LINK_LOCKED: GRABBED');
          } else if ((oldGesture === 'closed_fist' || oldGesture === 'pinch_zoom') && gesture === 'open_hand') {
            setSystemAlert('LINK_RELEASED');
          }
        }
      }

      const finalGestureName = activeConfirmedGesture.current;
      setDetectedGestureName(finalGestureName.toUpperCase());

      // --- Kinematics & Coordinate Mappings ---
      // Translate index/palm coordinates to normalized space
      const mappedX = (landmarks[9].x * 2 - 1) * (isMirrored ? -1 : 1);
      const mappedY = -(landmarks[9].y * 2 - 1);
      const mappedZ = landmarks[9].z; // Native depth proxy

      // Reset coordinates smoothly if hand has just reappeared
      if (isFirstFrameHand0.current || isFirstFrameHand1.current) {
        smoothedX.current = mappedX;
        smoothedY.current = mappedY;
        smoothedZ.current = mappedZ;
      } else {
        smoothedX.current = smoothedX.current * 0.75 + mappedX * 0.25;
        smoothedY.current = smoothedY.current * 0.75 + mappedY * 0.25;
        smoothedZ.current = smoothedZ.current * 0.75 + mappedZ * 0.25;
      }

      // Calculate hand rotation roll angle using knuckles vector (joint 5 to joint 17)
      const k5 = landmarks[5];
      const k17 = landmarks[17];
      let rollAngle = Math.atan2(k17.y - k5.y, k17.x - k5.x);
      if (!isRightHand) {
        rollAngle += Math.PI;
      }
      if (rollAngle > Math.PI) rollAngle -= Math.PI * 2;
      if (rollAngle < -Math.PI) rollAngle += Math.PI * 2;

      // Dispatch tracking results to rendering canvas
      onTrackGesture({
        handX: smoothedX.current,
        handY: smoothedY.current,
        handZ: smoothedZ.current,
        isPinching: isTwoHands ? false : finalGestureName === 'pinch_zoom',
        isGrabbing: isTwoHands ? false : (finalGestureName === 'open_hand' || finalGestureName === 'closed_fist' || finalGestureName === 'pinch_zoom'),
        gestureName: isTwoHands ? 'two_hand_zoom' : finalGestureName,
        wristRotation: rollAngle,
        confidence: confidence,
        isTwoHands,
        twoHandDistance,
      });

      // --- Successive Double Pinch detection for X-Ray toggles ---
      if (finalGestureName === 'pinch_zoom' && lastPinchState.current !== true) {
        const pinchNow = performance.now();
        if (pinchNow - lastDoublePinchTime.current < 450) {
          if (onTriggerCommand) onTriggerCommand('toggle_xray');
          setSystemAlert('DOUBLE_PINCH_XRAY_TOGGLE');
        }
        lastDoublePinchTime.current = pinchNow;
      }
      lastPinchState.current = finalGestureName === 'pinch_zoom';

      // --- Swipe Kinematics detection ---
      const palmX = wrist.x;
      if (lastPalmX.current !== null && lastPalmTime.current !== null) {
        const dx = palmX - lastPalmX.current;
        const dt = now - lastPalmTime.current;
        if (dt > 0) {
          const speedX = dx / (dt / 1000);
          if (now - lastSwipeTriggerTime.current > 1500) {
            if (speedX > 1.6) {
              onSwipe(isMirrored ? 'left' : 'right');
              setSystemAlert(isMirrored ? 'SWIPE_PREV_CHANNEL' : 'SWIPE_NEXT_CHANNEL');
              lastSwipeTriggerTime.current = now;
            } else if (speedX < -1.6) {
              onSwipe(isMirrored ? 'right' : 'left');
              setSystemAlert(isMirrored ? 'SWIPE_NEXT_CHANNEL' : 'SWIPE_PREV_CHANNEL');
              lastSwipeTriggerTime.current = now;
            }
          }

          // Wave tracking using filtered wrist direction history
          const currentDirX = speedX > 0 ? 1 : -1;
          if (currentDirX !== lastDirX.current && Math.abs(speedX) > 0.6) {
            lastDirX.current = currentDirX;
            directionChanges.current.push(now);
            directionChanges.current = directionChanges.current.filter(t => now - t < 1000);

            if (directionChanges.current.length >= 4 && now - lastWaveTime.current > 2000) {
              if (onTriggerCommand) onTriggerCommand('toggle_library');
              setSystemAlert('HAND_WAVE_LIBRARY_TRIGGER');
              lastWaveTime.current = now;
            }
          }
        }
      }
      lastPalmX.current = palmX;
      lastPalmTime.current = now;

      // --- Push / Pull explosive dynamic tracking ---
      if (lastPalmSize.current !== null && lastPalmTime.current !== null) {
        const dSize = palmSize - lastPalmSize.current;
        const dt = now - lastPalmTime.current;
        if (dt > 0) {
          const sizeSpeed = dSize / (dt / 1000);
          if (now - lastPushPullTriggerTime.current > 1800) {
            if (sizeSpeed > 0.45) {
              onPushPull('push');
              setSystemAlert('PALM_PUSH_EXPLODE');
              lastPushPullTriggerTime.current = now;
            } else if (sizeSpeed < -0.45) {
              onPushPull('pull');
              setSystemAlert('PALM_PULL_ASSEMBLE');
              lastPushPullTriggerTime.current = now;
            }
          }
        }
      }
      lastPalmSize.current = palmSize;

      // --- Circular winding angles for Auto-Rotate toggles ---
      palmHistory.current.push({ x: wrist.x, y: wrist.y, t: now });
      if (palmHistory.current.length > 20) palmHistory.current.shift();

      if (palmHistory.current.length >= 15 && now - lastCircleTime.current > 2200) {
        const sumX = palmHistory.current.reduce((sum, p) => sum + p.x, 0);
        const sumY = palmHistory.current.reduce((sum, p) => sum + p.y, 0);
        const avgX = sumX / palmHistory.current.length;
        const avgY = sumY / palmHistory.current.length;

        let cumulativeAngle = 0;
        let lastAng = null;

        for (const p of palmHistory.current) {
          const ang = Math.atan2(p.y - avgY, p.x - avgX);
          if (lastAng !== null) {
            let diff = ang - lastAng;
            if (diff > Math.PI) diff -= Math.PI * 2;
            if (diff < -Math.PI) diff += Math.PI * 2;
            cumulativeAngle += diff;
          }
          lastAng = ang;
        }

        if (Math.abs(cumulativeAngle) > Math.PI * 1.5) {
          if (onTriggerCommand) onTriggerCommand('toggle_auto_rotate');
          setSystemAlert('CIRCLE_ROTATE_ENGAGED');
          lastCircleTime.current = now;
          palmHistory.current = [];
        }
      }

      // --- Glowing Holographic Skeleton Overlay Rendering ---
      ctx.lineWidth = 3.5;
      ctx.shadowBlur = 12;

      // Draw beautiful joint segment lines and nodules for all detected hands
      smoothedMultiHandLandmarks.forEach((handLandmarks: any[], handIdx: number) => {
        const handHededness = results.multiHandedness?.[handIdx];
        const isHandRight = handHededness?.label === 'Right';
        ctx.shadowColor = isHandRight ? '#00f0ff' : '#bf00ff';

        CONNECTIONS.forEach(([i, j]) => {
          const p1 = handLandmarks[i];
          const p2 = handLandmarks[j];
          if (!p1 || !p2) return;

          const x1 = isMirrored ? (1 - p1.x) * canvas.width : p1.x * canvas.width;
          const y1 = p1.y * canvas.height;
          const x2 = isMirrored ? (1 - p2.x) * canvas.width : p2.x * canvas.width;
          const y2 = p2.y * canvas.height;

          ctx.strokeStyle = isHandRight ? 'rgba(0, 240, 255, 0.75)' : 'rgba(191, 0, 255, 0.75)';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        });

        // Draw tactical circular joint nodules with high-visibility white cores
        handLandmarks.forEach((p: any, idx: number) => {
          const cx = isMirrored ? (1 - p.x) * canvas.width : p.x * canvas.width;
          const cy = p.y * canvas.height;

          ctx.fillStyle = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20 
            ? '#ffffff' // Fingertips white core
            : isHandRight ? '#00f0ff' : '#bf00ff';

          ctx.beginPath();
          ctx.arc(cx, cy, idx === 8 ? 7 : 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Overlay index tip pointing bracket
          if (idx === 8 && finalGestureName === 'index_pointer' && handIdx === 0) {
            ctx.strokeStyle = '#ff003c';
            ctx.beginPath();
            ctx.arc(cx, cy, 14, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      });

      // --- Floating Holographic Stats Card near Hand ---
      const pMiddle = landmarks[9];
      const hx = isMirrored ? (1 - pMiddle.x) * canvas.width + 30 : pMiddle.x * canvas.width + 30;
      const hy = pMiddle.y * canvas.height - 30;

      // Draw a line connecting the stats card to the middle joint knuckle
      const knuckleX = isMirrored ? (1 - pMiddle.x) * canvas.width : pMiddle.x * canvas.width;
      const knuckleY = pMiddle.y * canvas.height;
      ctx.shadowBlur = 0;
      ctx.strokeStyle = isRightHand ? 'rgba(0, 240, 255, 0.4)' : 'rgba(191, 0, 255, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(knuckleX, knuckleY);
      ctx.lineTo(hx, hy + 30);
      ctx.stroke();

      ctx.fillStyle = 'rgba(1, 11, 26, 0.85)';
      ctx.strokeStyle = isRightHand ? '#00f0ff' : '#bf00ff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(hx, hy, 155, 75, 6);
      ctx.fill();
      ctx.stroke();

      // Write stats content
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(`KINETIC: ${isTwoHands ? 'TWO_HAND_ZOOM' : finalGestureName.toUpperCase()}`, hx + 8, hy + 16);
      
      ctx.fillStyle = isRightHand ? '#00f0ff' : '#bf00ff';
      ctx.fillText(`INDEX_COORD: [${mappedX.toFixed(2)}, ${mappedY.toFixed(2)}]`, hx + 8, hy + 29);
      ctx.fillText(isTwoHands && twoHandDistance ? `SPAN: ${twoHandDistance.toFixed(2)}m` : `ZOOM_SCALE: ${(palmSize * 100).toFixed(0)}%`, hx + 8, hy + 42);
      ctx.fillText(`LOCK: ${(confidence * 100).toFixed(0)}%`, hx + 8, hy + 55);
      
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`STARK_CORES: NOMINAL`, hx + 8, hy + 67);
    });

    // --- Performance-Optimized Camera Frame Downsampler and Skip Loop ---
    let isProcessingFrame = false;
    let lastProcessedFrameTime = 0;

    const camera = new CameraClass(video, {
      onFrame: async () => {
        if (isProcessingFrame) return; // Skip frame if MediaPipe is still busy (eliminates lag build-up)
        const now = performance.now();
        // Limit hand-tracking rate to 30 FPS to leave ample CPU cycles for Three.js rendering
        if (now - lastProcessedFrameTime < 33) {
          return;
        }
        
        isProcessingFrame = true;
        lastProcessedFrameTime = now;
        const startTime = performance.now();
        try {
          await hands.send({ image: video });
        } catch (err) {
          // ignore transient frame drops
        } finally {
          isProcessingFrame = false;
          const duration = performance.now() - startTime;
          // Store processing metrics globally for the Developer Performance Panel
          (window as any)._mediaPipeProcessTime = duration;
        }
      },
      width: 480, // Downscale camera frame resolution to 480x360 to optimize processing speed
      height: 360,
    });
    camera.start();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      try {
        camera.stop();
        hands.close();
      } catch (err) {
        console.log(err);
      }
    };
  }, [hasPermission, isMediaPipeLoaded, isMirrored]);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
      
      {/* Background WebCam Stream */}
      {hasPermission ? (
        <div className="relative w-full h-full">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
            style={{
              transform: isMirrored ? 'scaleX(-1)' : 'none',
              filter: `brightness(${brightness}) ${isBackgroundBlurred ? 'blur(8px) scale(1.02)' : 'none'}`,
              opacity: 0.42, // Rich dark sci-fi blend overlay
            }}
          />
          {/* Active HUD Landmark Overlay */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block z-10"
          />
        </div>
      ) : (
        /* Dynamic CSS holographic cyber laboratory fallback if webcam denied */
        <div className="absolute inset-0 w-full h-full bg-[#010b24] flex flex-col items-center justify-center border border-cyan-500/20">
          
          {/* Circular glowing grid radar background */}
          <div className="absolute w-[500px] h-[500px] rounded-full border border-cyan-500/10 animate-spin" style={{ animationDuration: '30s' }} />
          <div className="absolute w-[400px] h-[400px] rounded-full border border-dashed border-cyan-500/5 animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }} />

          <div className="relative z-10 flex flex-col items-center max-w-md text-center p-6 bg-slate-950/80 border border-cyan-500/30 rounded-xl backdrop-blur-md shadow-2xl">
            <Cpu className="w-10 h-10 text-cyan-400 mb-3 animate-pulse" />
            <h4 className="font-mono text-sm font-black text-cyan-200 uppercase tracking-widest mb-1.5">
              Holographic Terminal Standby
            </h4>
            <p className="font-sans text-xs text-slate-400 mb-4 leading-relaxed">
              Real-world computer vision offline. System shifted to laboratory simulator deck. Slide the cyber tracking cursor below to command floating matrices.
            </p>
            <div className="font-mono text-[9px] text-cyan-500 bg-cyan-950/30 border border-cyan-500/10 px-3 py-1.5 rounded uppercase tracking-wider">
              FALLBACK_EMULATOR_GRID: NOMINAL_ACTIVE
            </div>
          </div>
        </div>
      )}

      {/* Futuristic AR Helmet HUD Overlay Frame */}
      <div className="absolute inset-0 border border-cyan-500/10 p-6 flex flex-col justify-between z-20">
        
        {/* Top HUD Row */}
        <div className="flex justify-between items-start">
          {/* Top Left: Active running computer vision telemetry */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Scan className="w-5 h-5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="font-mono text-sm font-black tracking-widest text-cyan-400">VISION_MATRIX_READY</span>
            </div>
            <div className="font-mono text-[9px] text-cyan-600/80 leading-none space-y-0.5 mt-1">
              <p>MEDIAPIPE_HANDS: V1_ACTIVE</p>
              <p>LATENCY_FPS: {fps} (STEADY)</p>
              <p>HARDWARE_RENDER: WEBGL2_CORE</p>
            </div>
          </div>

          {/* Top Right: Hand telemetry statistics */}
          <div className="flex items-center gap-4 text-right">
            <div className="font-mono text-[10px] text-cyan-500 space-y-0.5">
              <p className="flex items-center justify-end gap-1.5 font-bold">
                <span className={`w-1.5 h-1.5 rounded-full ${hasPermission ? 'bg-emerald-400' : 'bg-yellow-500'} animate-pulse`} />
                WEBCAM_SYNC: <span className="text-white">{hasPermission ? 'LIVE_STREAM' : 'SIMULATED'}</span>
              </p>
              <p>GRID_SENSITIVITY: 98.2%</p>
              <p>LOCK_CONFIDENCE: <span className="text-purple-300 font-bold">{trackingConfidence}%</span></p>
            </div>
            <div className="h-9 w-px bg-cyan-500/20" />
            <div className="font-mono text-left">
              <span className="text-[9px] text-cyan-600 uppercase block leading-none">CV GESTURE</span>
              <span className={`text-xs font-black uppercase tracking-wider block text-yellow-400 animate-pulse`}>
                {detectedGestureName}
              </span>
            </div>
          </div>
        </div>

        {/* Center Target Crosshair */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <div className="absolute w-full h-[1px] bg-cyan-400/40" />
            <div className="absolute h-full w-[1px] bg-cyan-400/40" />
            <div className="w-2 h-2 rounded-full border border-cyan-400 animate-ping" />
          </div>
          <div className="absolute w-80 h-80 rounded-full border border-cyan-400/5 animate-spin" style={{ animationDuration: '40s' }} />
        </div>

        {/* Bottom HUD Row */}
        <div className="flex justify-between items-end">
          <div className="font-mono text-[9px] text-cyan-600/80 space-y-0.5">
            <p>HOLO_GRID_REFRACTION: ACTIVE</p>
            <p>GESTURE_SET: TONY_STARK_LAB_V3</p>
            <p>ALERT_LOG: {systemAlert}</p>
          </div>

          <div className="text-right font-mono text-[10px] text-cyan-400/70 tracking-widest uppercase flex items-center gap-1.5 font-bold">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
            <span>[WEBCAM HUD ACTIVE]</span>
          </div>
        </div>

      </div>

    </div>
  );
}
