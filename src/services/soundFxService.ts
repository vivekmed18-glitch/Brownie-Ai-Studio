// Native Web Audio API Procedural Sound Effects Engine (Zero External Audio Assets)
class SoundFXService {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.4;
  private lastPlayTime: Record<string, number> = {};

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  // 1. Snappy Pop sound (triggers on active highlighted keywords & emojis)
  playPop(pitchMultiplier: number = 1.0) {
    if (this.isMuted) return;
    const now = Date.now();
    if (now - (this.lastPlayTime['pop'] || 0) < 120) return; // Debounce rapid spam
    this.lastPlayTime['pop'] = now;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const startTime = ctx.currentTime;
      const baseFreq = 540 * pitchMultiplier;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, startTime);
      osc.frequency.exponentialRampToValueAtTime(140, startTime + 0.08);

      gain.gain.setValueAtTime(this.volume * 0.7, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.08);
    } catch (e) {
      // Audio playback notice
    }
  }

  // 2. Cinematic Whoosh sound (triggers on phrase chunk & sentence transitions)
  playWhoosh() {
    if (this.isMuted) return;
    const now = Date.now();
    if (now - (this.lastPlayTime['whoosh'] || 0) < 600) return; // Max once per 600ms
    this.lastPlayTime['whoosh'] = now;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const bufferSize = ctx.sampleRate * 0.25;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Generate soft pink noise
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.05;
        b1 = 0.96 * b1 + white * 0.11;
        b2 = 0.86 * b2 + white * 0.25;
        data[i] = (b0 + b1 + b2) * 0.4;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 3.0;

      const startTime = ctx.currentTime;
      filter.frequency.setValueAtTime(260, startTime);
      filter.frequency.exponentialRampToValueAtTime(1600, startTime + 0.12);
      filter.frequency.exponentialRampToValueAtTime(300, startTime + 0.25);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(this.volume * 0.45, startTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(startTime);
      noise.stop(startTime + 0.25);
    } catch (e) {
      // Audio playback notice
    }
  }

  // 3. Shimmering Chime / Cash Ding (triggers on money, wealth & viral words)
  playDing() {
    if (this.isMuted) return;
    const now = Date.now();
    if (now - (this.lastPlayTime['ding'] || 0) < 500) return;
    this.lastPlayTime['ding'] = now;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const startTime = ctx.currentTime;
      const frequencies = [1760, 2640]; // A6 and E7 harmonic shimmer

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        const peakGain = (idx === 0 ? 0.35 : 0.2) * this.volume;
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.6);
      });
    } catch (e) {
      // Audio playback notice
    }
  }

  // 4. Dramatic Sub-Bass Impact Boom (triggers on shock & punch moments)
  playBoom() {
    if (this.isMuted) return;
    const now = Date.now();
    if (now - (this.lastPlayTime['boom'] || 0) < 1000) return;
    this.lastPlayTime['boom'] = now;

    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const startTime = ctx.currentTime;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, startTime);
      osc.frequency.exponentialRampToValueAtTime(32, startTime + 0.4);

      gain.gain.setValueAtTime(this.volume * 0.8, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.4);
    } catch (e) {
      // Audio playback notice
    }
  }
}

export const soundFX = new SoundFXService();
