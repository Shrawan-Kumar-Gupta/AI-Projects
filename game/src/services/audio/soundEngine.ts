class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private masterGain: GainNode | null = null;

  // Engine sound nodes
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private isEngineRunning = false;

  // Skid sound nodes
  private skidNode: AudioBufferSourceNode | null = null;
  private skidGain: GainNode | null = null;
  private isSkidding = false;

  // Nitro sound nodes
  private nitroGain: GainNode | null = null;
  private isNitroPlaying = false;

  constructor() {
    // AudioContext will be initialized on user interaction
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.8;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 0.8, this.ctx.currentTime);
    }
  }

  public setMasterVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : vol, this.ctx.currentTime);
    }
  }

  // Start engine loop
  public startEngine() {
    this.initCtx();
    if (!this.ctx || this.isEngineRunning) return;

    try {
      this.engineOsc1 = this.ctx.createOscillator();
      this.engineOsc2 = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();
      this.engineFilter = this.ctx.createBiquadFilter();

      this.engineOsc1.type = 'sawtooth';
      this.engineOsc2.type = 'triangle';

      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 300;

      this.engineGain.gain.value = 0.15;

      this.engineOsc1.connect(this.engineFilter);
      this.engineOsc2.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      if (this.masterGain) {
        this.engineGain.connect(this.masterGain);
      }

      this.engineOsc1.start();
      this.engineOsc2.start();
      this.isEngineRunning = true;
    } catch {
      // Audio fallback
    }
  }

  public updateEngineRpm(rpm: number, speedKmh: number) {
    if (!this.isEngineRunning || !this.ctx || !this.engineOsc1 || !this.engineOsc2 || !this.engineFilter) return;

    // Pitch mapping: 1000 RPM -> 50Hz, 8000 RPM -> 380Hz
    const baseFreq = 40 + (rpm / 8000) * 320;
    const time = this.ctx.currentTime;

    this.engineOsc1.frequency.setTargetAtTime(baseFreq, time, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 0.5, time, 0.05);
    this.engineFilter.frequency.setTargetAtTime(200 + baseFreq * 2 + speedKmh * 3, time, 0.05);
  }

  public stopEngine() {
    if (this.isEngineRunning && this.engineOsc1 && this.engineOsc2) {
      try {
        this.engineOsc1.stop();
        this.engineOsc2.stop();
      } catch {}
      this.isEngineRunning = false;
    }
  }

  // Drift skid noise generator
  public setSkidSound(skidding: boolean) {
    this.initCtx();
    if (!this.ctx) return;

    if (skidding && !this.isSkidding) {
      try {
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        this.skidNode = this.ctx.createBufferSource();
        this.skidNode.buffer = noiseBuffer;
        this.skidNode.loop = true;

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.value = 1200;
        bandpass.Q.value = 3.0;

        this.skidGain = this.ctx.createGain();
        this.skidGain.gain.value = 0.25;

        this.skidNode.connect(bandpass);
        bandpass.connect(this.skidGain);
        if (this.masterGain) {
          this.skidGain.connect(this.masterGain);
        }

        this.skidNode.start();
        this.isSkidding = true;
      } catch {}
    } else if (!skidding && this.isSkidding && this.skidNode) {
      try {
        this.skidNode.stop();
      } catch {}
      this.isSkidding = false;
    }
  }

  // Nitro boost roar
  public setNitroSound(active: boolean) {
    this.initCtx();
    if (!this.ctx) return;

    if (active && !this.isNitroPlaying) {
      try {
        const osc = this.ctx.createOscillator();
        const noiseGain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(450, this.ctx.currentTime + 0.3);

        noiseGain.gain.setValueAtTime(0.3, this.ctx.currentTime);

        osc.connect(noiseGain);
        if (this.masterGain) {
          noiseGain.connect(this.masterGain);
        }

        osc.start();
        osc.stop(this.ctx.currentTime + 0.5);
        this.isNitroPlaying = true;
        setTimeout(() => { this.isNitroPlaying = false; }, 500);
      } catch {}
    }
  }

  // Automotive Horn (Dual-tone F# and C#)
  public playHorn() {
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';

      osc1.frequency.value = 415; // G#4
      osc2.frequency.value = 520; // C5

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.6);

      osc1.connect(gain);
      osc2.connect(gain);
      if (this.masterGain) {
        gain.connect(this.masterGain);
      }

      osc1.start();
      osc2.start();
      osc1.stop(this.ctx.currentTime + 0.6);
      osc2.stop(this.ctx.currentTime + 0.6);
    } catch {}
  }

  // Collision impact sound
  public playCollision() {
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);

      osc.connect(gain);
      if (this.masterGain) {
        gain.connect(this.masterGain);
      }

      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch {}
  }

  // Countdown Beep
  public playCountdownBeep(isGo: boolean = false) {
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = isGo ? 880 : 440; // A5 vs A4

      gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + (isGo ? 0.6 : 0.3));

      osc.connect(gain);
      if (this.masterGain) {
        gain.connect(this.masterGain);
      }

      osc.start();
      osc.stop(this.ctx.currentTime + (isGo ? 0.6 : 0.3));
    } catch {}
  }

  // UI Button Click
  public playUiClick() {
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      if (this.masterGain) {
        gain.connect(this.masterGain);
      }

      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {}
  }
}

export const soundEngine = new SoundEngine();
