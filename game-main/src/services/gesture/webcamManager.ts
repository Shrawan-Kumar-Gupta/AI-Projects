import { logGesturePipeline } from '../../utils/logger';
import { CameraDevice, CameraErrorCode, CameraPipelineStage } from '../../types/gesture';

export class WebcamManager {
  private stream: MediaStream | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private activeDeviceId: string | null = null;
  private isConnecting = false;

  public checkBrowserSupport(): boolean {
    const isSupported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    if (!isSupported) {
      logGesturePipeline('Browser Unsupported', 'navigator.mediaDevices or getUserMedia missing', 'error');
    }
    return isSupported;
  }

  public async enumerateVideoDevices(): Promise<CameraDevice[]> {
    if (!this.checkBrowserSupport()) return [];
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices
        .filter((d) => d.kind === 'videoinput')
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${index + 1} (${d.deviceId.substring(0, 8)}...)`,
          groupId: d.groupId
        }));

      logGesturePipeline('Camera Devices Enumerated', videoDevices);
      return videoDevices;
    } catch (err) {
      logGesturePipeline('Failed to enumerate camera devices', err, 'warn');
      return [];
    }
  }

  public async startCamera(
    videoElement: HTMLVideoElement,
    preferredDeviceId?: string | null,
    onStageChange?: (stage: CameraPipelineStage, errorCode?: CameraErrorCode | null, errorMsg?: string | null) => void
  ): Promise<{ success: boolean; stream: MediaStream | null; error?: string; errorCode?: CameraErrorCode }> {
    if (!this.checkBrowserSupport()) {
      onStageChange?.('error', 'BROWSER_UNSUPPORTED', 'Your browser does not support webcam access.');
      return { success: false, stream: null, error: 'Browser unsupported', errorCode: 'BROWSER_UNSUPPORTED' };
    }

    if (this.isConnecting) {
      return { success: false, stream: this.stream, error: 'Connection in progress' };
    }

    this.isConnecting = true;
    this.videoElement = videoElement;

    onStageChange?.('requesting_permission');
    logGesturePipeline('Camera Permission Requested');

    // Stop existing stream if running
    this.stopCamera();

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
          frameRate: { ideal: 60, max: 60 },
          ...(preferredDeviceId ? { deviceId: { exact: preferredDeviceId } } : {})
        },
        audio: false
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.stream = mediaStream;

      logGesturePipeline('Camera Permission Granted & Stream Created', {
        tracks: mediaStream.getVideoTracks().length,
        label: mediaStream.getVideoTracks()[0]?.label
      });

      onStageChange?.('connecting_camera');

      // Setup video element srcObject
      videoElement.srcObject = mediaStream;
      videoElement.setAttribute('playsinline', 'true');
      videoElement.muted = true;

      // Listen for stream track end or mute (interruption recovery)
      const track = mediaStream.getVideoTracks()[0];
      if (track) {
        this.activeDeviceId = track.getSettings().deviceId || preferredDeviceId || null;

        track.onended = () => {
          logGesturePipeline('Camera Stream Disconnected / Ended', null, 'warn');
          onStageChange?.('error', 'DISCONNECTED', 'Camera stream disconnected unexpectedly.');
        };

        track.onmute = () => {
          logGesturePipeline('Camera Stream Muted', null, 'warn');
        };
      }

      // Wait for loadedmetadata event
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Video metadata loading timed out'));
        }, 5000);

        const onLoaded = () => {
          clearTimeout(timeout);
          videoElement.removeEventListener('loadedmetadata', onLoaded);
          logGesturePipeline('Video Metadata Loaded', {
            videoWidth: videoElement.videoWidth,
            videoHeight: videoElement.videoHeight
          });
          resolve();
        };

        if (videoElement.readyState >= 1 && videoElement.videoWidth > 0) {
          clearTimeout(timeout);
          logGesturePipeline('Video Metadata already ready', {
            videoWidth: videoElement.videoWidth,
            videoHeight: videoElement.videoHeight
          });
          resolve();
        } else {
          videoElement.addEventListener('loadedmetadata', onLoaded);
        }
      });

      // Play video
      await videoElement.play();
      logGesturePipeline('Video Playback Started', {
        readyState: videoElement.readyState,
        paused: videoElement.paused
      });

      this.isConnecting = false;
      return { success: true, stream: mediaStream };
    } catch (err: any) {
      this.isConnecting = false;
      let errorCode: CameraErrorCode = 'UNKNOWN_ERROR';
      let errorMsg = 'Failed to access camera.';

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorCode = 'PERMISSION_DENIED';
        errorMsg = 'Camera permission denied. Please allow camera access in browser address bar and click Retry.';
        logGesturePipeline('Camera Permission Denied', err, 'warn');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorCode = 'NO_CAMERA_FOUND';
        errorMsg = 'No webcam device found on your system. Please plug in a camera and click Retry.';
        logGesturePipeline('No Camera Found', err, 'error');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorCode = 'CAMERA_BUSY';
        errorMsg = 'Camera is currently in use by another application or tab. Close other apps and click Retry.';
        logGesturePipeline('Camera Busy', err, 'error');
      } else {
        errorCode = 'UNKNOWN_ERROR';
        errorMsg = err.message || 'Camera error occurred.';
        logGesturePipeline('Camera Error', err, 'error');
      }

      onStageChange?.('error', errorCode, errorMsg);
      return { success: false, stream: null, error: errorMsg, errorCode };
    }
  }

  public stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
    this.activeDeviceId = null;
    this.isConnecting = false;
    logGesturePipeline('Camera Stopped');
  }

  public getActiveStream(): MediaStream | null {
    return this.stream;
  }

  public getActiveDeviceId(): string | null {
    return this.activeDeviceId;
  }
}

export const webcamManager = new WebcamManager();
