import type { BgmMode, BgmTrackId, BgmTrackMeta, GameSoundEvent } from '../types/game';

const STORAGE_KEY = 'turbo_duo_audio_v3';

export const BGM_PLAYLIST: BgmTrackMeta[] = [
  { id: 'neon_turbo', name: 'Neon Turbo', mood: 'Sôi nổi, nhanh' },
  { id: 'sakura_chill', name: 'Sakura Chill', mood: 'Nhẹ nhàng, êm dịu' },
  { id: 'cyber_sprint', name: 'Cyber Sprint', mood: 'Kịch tính, dồn dập' },
  { id: 'midnight_cruise', name: 'Midnight Cruise', mood: 'Thư giãn, retro' },
];

export const BGM_TRACK_MAP: Record<BgmTrackId, BgmTrackMeta> = {
  neon_turbo: BGM_PLAYLIST[0],
  sakura_chill: BGM_PLAYLIST[1],
  cyber_sprint: BGM_PLAYLIST[2],
  midnight_cruise: BGM_PLAYLIST[3],
};

interface AudioPrefs {
  bgmMode: BgmMode;
  lastTrack: BgmTrackId;
  sfxEnabled: boolean;
}

const VALID_TRACKS = new Set<BgmTrackId>(BGM_PLAYLIST.map((t) => t.id));

function loadPrefs(): AudioPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bgmMode: 'neon_turbo', lastTrack: 'neon_turbo', sfxEnabled: true };
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    const lastTrack: BgmTrackId =
      parsed.lastTrack && VALID_TRACKS.has(parsed.lastTrack) ? parsed.lastTrack : 'neon_turbo';
    const bgmMode: BgmMode =
      parsed.bgmMode === 'off'
        ? 'off'
        : parsed.bgmMode && VALID_TRACKS.has(parsed.bgmMode)
          ? parsed.bgmMode
          : lastTrack;
    return {
      bgmMode,
      lastTrack,
      sfxEnabled: parsed.sfxEnabled !== false,
    };
  } catch {
    return { bgmMode: 'neon_turbo', lastTrack: 'neon_turbo', sfxEnabled: true };
  }
}

function savePrefs(prefs: AudioPrefs): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

// Track 1: Neon Turbo (Am -> F -> C -> G, ~138 BPM energetic synthwave)
const NEON_BASS = [
  110.0, 110.0, 110.0, 110.0, 110.0, 110.0, 110.0, 110.0,
  87.31, 87.31, 87.31, 87.31, 87.31, 87.31, 87.31, 87.31,
  130.81, 130.81, 130.81, 130.81, 130.81, 130.81, 130.81, 130.81,
  98.0, 98.0, 98.0, 98.0, 98.0, 98.0, 123.47, 110.0,
];
const NEON_LEAD: Array<number | null> = [
  440.0, null, 523.25, null, 659.25, 587.33, 523.25, null,
  349.23, null, 440.0, null, 523.25, null, 659.25, 587.33,
  523.25, null, 659.25, null, 783.99, 659.25, 523.25, null,
  392.0, null, 493.88, null, 587.33, 493.88, 392.0, null,
];

// Track 2: Sakura Chill (Fmaj7 -> Em7 -> Dm7 -> Cmaj7, calm lo-fi)
const SAKURA_CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63],
  [164.81, 196.0, 246.94, 293.66],
  [146.83, 174.61, 220.0, 261.63],
  [130.81, 164.81, 196.0, 246.94],
];
const SAKURA_MELODY: Array<number | null> = [
  523.25, null, null, 440.0, null, 392.0, null, 329.63,
  392.0, null, 440.0, null, 329.63, null, null, null,
  440.0, null, 523.25, null, 392.0, null, 349.23, null,
  329.63, null, null, 293.66, 261.63, null, null, null,
];

// Track 3: Cyber Sprint (Em -> C -> D -> B7, ~152 BPM intense dark electro)
const CYBER_BASS = [
  82.41, 82.41, 164.81, 82.41, 82.41, 164.81, 82.41, 164.81,
  65.41, 65.41, 130.81, 65.41, 65.41, 130.81, 65.41, 130.81,
  73.42, 73.42, 146.83, 73.42, 73.42, 146.83, 73.42, 146.83,
  61.74, 61.74, 123.47, 61.74, 73.42, 146.83, 77.78, 155.56,
];
const CYBER_ARP: number[] = [
  329.63, 392.0, 493.88, 659.25, 493.88, 392.0, 329.63, 493.88,
  261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 261.63, 392.0,
  293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 293.66, 440.0,
  246.94, 311.13, 369.99, 493.88, 369.99, 311.13, 493.88, 587.33,
];

// Track 4: Midnight Cruise (Dm -> Bb -> F -> C, ~96 BPM retro vaporwave)
const MIDNIGHT_CHORDS: number[][] = [
  [146.83, 220.0, 261.63, 349.23],
  [116.54, 174.61, 233.08, 293.66],
  [174.61, 220.0, 261.63, 329.63],
  [130.81, 196.0, 261.63, 329.63],
];
const MIDNIGHT_LEAD: Array<number | null> = [
  587.33, null, 523.25, null, 440.0, null, 523.25, null,
  466.16, null, 440.0, null, 349.23, null, null, null,
  523.25, null, 440.0, null, 392.0, null, 440.0, null,
  392.0, null, null, 329.63, 293.66, null, 329.63, null,
];

const STEP_MS_MAP: Record<BgmTrackId, number> = {
  neon_turbo: 109,
  sakura_chill: 215,
  cyber_sprint: 98,
  midnight_cruise: 156,
};

class SoundManager {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmShouldPlay = false;
  private bgmDucked = false;
  private prefs: AudioPrefs =
    typeof window !== 'undefined'
      ? loadPrefs()
      : { bgmMode: 'neon_turbo', lastTrack: 'neon_turbo', sfxEnabled: true };

  public getBgmMode(): BgmMode {
    return this.prefs.bgmMode;
  }

  public isSfxEnabled(): boolean {
    return this.prefs.sfxEnabled;
  }

  public setBgmMode(mode: BgmMode): void {
    const changed = this.prefs.bgmMode !== mode;
    this.prefs.bgmMode = mode;
    if (mode !== 'off') {
      this.prefs.lastTrack = mode;
    }
    savePrefs(this.prefs);

    if (mode === 'off') {
      this.stopBgmTimer();
      return;
    }

    if (changed) {
      this.stopBgmTimer();
      this.bgmStep = 0;
    }

    if (this.bgmShouldPlay) {
      this.ensureContext();
      this.startBgmTimer();
    }
  }

  public nextTrack(): BgmTrackId {
    const currentId: BgmTrackId =
      this.prefs.bgmMode === 'off' ? this.prefs.lastTrack : this.prefs.bgmMode;
    const idx = BGM_PLAYLIST.findIndex((t) => t.id === currentId);
    const next = BGM_PLAYLIST[(idx + 1) % BGM_PLAYLIST.length].id;
    this.setBgmMode(next);
    return next;
  }

  public toggleMuteBgm(): BgmMode {
    if (this.prefs.bgmMode === 'off') {
      this.setBgmMode(this.prefs.lastTrack);
      return this.prefs.lastTrack;
    }
    this.setBgmMode('off');
    return 'off';
  }

  public setSfxEnabled(enabled: boolean): void {
    this.prefs.sfxEnabled = enabled;
    savePrefs(this.prefs);
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.bgmShouldPlay && this.prefs.bgmMode !== 'off' && this.bgmTimer === null) {
      this.startBgmTimer();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.2;
      this.bgmGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.32;
      this.sfxGain.connect(this.ctx.destination);

      const sampleRate = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public startBgm(): void {
    this.bgmShouldPlay = true;
    this.setBgmDuck(false);
    if (this.prefs.bgmMode === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.startBgmTimer();
  }

  public stopBgm(): void {
    this.bgmShouldPlay = false;
    this.stopBgmTimer();
  }

  public setBgmDuck(ducked: boolean): void {
    this.bgmDucked = ducked;
    if (this.ctx && this.bgmGain) {
      const base = this.prefs.bgmMode === 'sakura_chill' ? 0.22 : 0.2;
      const target = ducked ? 0.06 : base;
      this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }
  }

  private startBgmTimer(): void {
    if (this.bgmTimer !== null || this.prefs.bgmMode === 'off') return;
    const trackId = this.prefs.bgmMode;
    const stepMs = STEP_MS_MAP[trackId];

    this.bgmTimer = window.setInterval(() => {
      if (this.prefs.bgmMode === 'off' || !this.bgmShouldPlay) {
        this.stopBgmTimer();
        return;
      }
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running' || !this.bgmGain) return;

      switch (this.prefs.bgmMode) {
        case 'neon_turbo':
          this.scheduleNeonStep(ctx, this.bgmGain, this.bgmStep);
          break;
        case 'sakura_chill':
          this.scheduleSakuraStep(ctx, this.bgmGain, this.bgmStep);
          break;
        case 'cyber_sprint':
          this.scheduleCyberStep(ctx, this.bgmGain, this.bgmStep);
          break;
        case 'midnight_cruise':
          this.scheduleMidnightStep(ctx, this.bgmGain, this.bgmStep);
          break;
      }
      this.bgmStep = (this.bgmStep + 1) % 32;
    }, stepMs);
  }

  private stopBgmTimer(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private scheduleKick(ctx: AudioContext, dest: AudioNode, now: number, pitch = 145, vol = 0.65): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  private scheduleNeonStep(ctx: AudioContext, dest: AudioNode, step: number): void {
    const now = ctx.currentTime;
    const barStep = step % 16;

    if (barStep % 4 === 0) this.scheduleKick(ctx, dest, now, 145, 0.65);
    if (barStep === 4 || barStep === 12) this.playNoise(ctx, dest, now, 0.09, 1400, 'highpass', 0.28);
    if (barStep % 2 === 1 && !this.bgmDucked) this.playNoise(ctx, dest, now, 0.035, 6800, 'highpass', 0.12);

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(NEON_BASS[step] * (barStep % 2 === 1 ? 2 : 1), now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(barStep % 2 === 1 ? 520 : 380, now);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(filter);
    filter.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.1);

    const leadFreq = NEON_LEAD[step];
    if (leadFreq !== null && !this.bgmDucked) {
      this.playTone(ctx, dest, leadFreq, leadFreq, now, 0.12, 'square', 0.075);
    }
  }

  private scheduleSakuraStep(ctx: AudioContext, dest: AudioNode, step: number): void {
    const now = ctx.currentTime;
    const barIndex = Math.floor(step / 8) % SAKURA_CHORDS.length;
    const beatInBar = step % 8;

    if (beatInBar === 0) {
      SAKURA_CHORDS[barIndex].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.18 : 0.07, now + 0.18);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.65);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 1.7);
      });
    }

    if (beatInBar === 0 || beatInBar === 4) this.scheduleKick(ctx, dest, now, 98, 0.24);
    if (beatInBar === 2 || beatInBar === 6) this.playNoise(ctx, dest, now, 0.08, 3200, 'lowpass', 0.06);

    const melFreq = SAKURA_MELODY[step];
    if (melFreq !== null && !this.bgmDucked) {
      const mel = ctx.createOscillator();
      const mg = ctx.createGain();
      mel.type = 'sine';
      mel.frequency.setValueAtTime(melFreq, now);
      mg.gain.setValueAtTime(0.001, now);
      mg.gain.linearRampToValueAtTime(0.14, now + 0.03);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      mel.connect(mg);
      mg.connect(dest);
      mel.start(now);
      mel.stop(now + 0.65);
    }
  }

  private scheduleCyberStep(ctx: AudioContext, dest: AudioNode, step: number): void {
    const now = ctx.currentTime;
    const barStep = step % 16;

    // Driving punchy double kick pattern
    if (barStep % 4 === 0 || barStep === 14) {
      this.scheduleKick(ctx, dest, now, 165, 0.72);
    }
    if (barStep === 4 || barStep === 12) {
      this.playNoise(ctx, dest, now, 0.085, 1900, 'bandpass', 0.34);
    }
    if (!this.bgmDucked) {
      this.playNoise(ctx, dest, now, 0.025, 7600, 'highpass', barStep % 2 === 0 ? 0.09 : 0.14);
    }

    // Aggressive acid bass
    const bass = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const bg = ctx.createGain();
    bass.type = 'sawtooth';
    bass.frequency.setValueAtTime(CYBER_BASS[step], now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(barStep % 2 === 0 ? 680 : 340, now);
    bg.gain.setValueAtTime(0.28, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    bass.connect(filter);
    filter.connect(bg);
    bg.connect(dest);
    bass.start(now);
    bass.stop(now + 0.095);

    // Rapid dark chiptune arpeggio
    if (!this.bgmDucked) {
      this.playTone(ctx, dest, CYBER_ARP[step], CYBER_ARP[step], now, 0.07, 'square', 0.068);
    }
  }

  private scheduleMidnightStep(ctx: AudioContext, dest: AudioNode, step: number): void {
    const now = ctx.currentTime;
    const barIndex = Math.floor(step / 8) % MIDNIGHT_CHORDS.length;
    const beatInBar = step % 8;

    if (beatInBar === 0 || beatInBar === 4) {
      this.scheduleKick(ctx, dest, now, 118, 0.42);
    }
    if (beatInBar === 2 || beatInBar === 6) {
      this.playNoise(ctx, dest, now, 0.11, 1100, 'lowpass', 0.16);
    }

    // Warm retro synth pad chord
    if (beatInBar === 0) {
      MIDNIGHT_CHORDS[barIndex].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.045, now + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
        osc.connect(filter);
        filter.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 1.2);
      });
    }

    // Retro cruise bass pulse
    if (beatInBar % 2 === 0) {
      const root = MIDNIGHT_CHORDS[barIndex][0] / 2;
      this.playTone(ctx, dest, root, root, now, 0.2, 'triangle', 0.22);
    }

    // Dreamy vaporwave lead
    const leadFreq = MIDNIGHT_LEAD[step];
    if (leadFreq !== null && !this.bgmDucked) {
      this.playTone(ctx, dest, leadFreq, leadFreq, now, 0.34, 'triangle', 0.11);
    }
  }

  private playNoise(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    duration: number,
    freq: number,
    filterType: BiquadFilterType,
    volume: number,
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, startTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  private playTone(
    ctx: AudioContext,
    dest: AudioNode,
    freqStart: number,
    freqEnd: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }
    g.gain.setValueAtTime(volume, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  public playEvents(events: GameSoundEvent[]): void {
    if (!this.prefs.sfxEnabled || events.length === 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const dest = this.sfxGain;
    const now = ctx.currentTime;

    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      switch (ev.type) {
        case 'countdown':
          this.playTone(
            ctx,
            dest,
            440 + (3 - ev.value) * 60,
            440 + (3 - ev.value) * 60,
            now,
            0.14,
            'square',
            0.25,
          );
          break;
        case 'go':
          this.playTone(ctx, dest, 523.25, 1046.5, now, 0.26, 'sawtooth', 0.24);
          this.playTone(ctx, dest, 659.25, 1318.5, now, 0.3, 'triangle', 0.28);
          break;
        case 'lane':
          this.playTone(ctx, dest, 260, 410, now, 0.055, 'triangle', 0.14);
          break;
        case 'pickup':
          this.playTone(ctx, dest, 587.33, 587.33, now, 0.07, 'sine', 0.25);
          this.playTone(ctx, dest, 783.99, 783.99, now + 0.06, 0.07, 'sine', 0.25);
          this.playTone(ctx, dest, 1046.5, 1174.66, now + 0.12, 0.14, 'sine', 0.28);
          break;
        case 'correct':
          this.playTone(ctx, dest, 523.25, 523.25, now, 0.1, 'triangle', 0.3);
          this.playTone(ctx, dest, 659.25, 659.25, now + 0.07, 0.12, 'triangle', 0.3);
          this.playTone(ctx, dest, 783.99, 1046.5, now + 0.14, 0.24, 'sine', 0.32);
          break;
        case 'wrong':
          this.playTone(ctx, dest, 195, 145, now, 0.18, 'sawtooth', 0.26);
          this.playTone(ctx, dest, 155, 110, now + 0.14, 0.24, 'sawtooth', 0.24);
          break;
        case 'nitro':
          this.playNoise(ctx, dest, now, 0.42, 950, 'bandpass', 0.45);
          this.playTone(ctx, dest, 180, 740, now, 0.36, 'sawtooth', 0.2);
          break;
        case 'shield':
          this.playTone(ctx, dest, 659.25, 1318.5, now, 0.22, 'sine', 0.22);
          this.playTone(ctx, dest, 987.77, 1480, now + 0.05, 0.22, 'triangle', 0.2);
          break;
        case 'slow':
          this.playTone(ctx, dest, 720, 190, now, 0.32, 'sine', 0.22);
          break;
        case 'crash':
          this.playTone(ctx, dest, 140, 38, now, 0.22, 'sawtooth', 0.55);
          this.playNoise(ctx, dest, now, 0.2, 650, 'lowpass', 0.55);
          break;
        case 'shield_smash':
          this.playTone(ctx, dest, 880, 440, now, 0.12, 'square', 0.22);
          this.playNoise(ctx, dest, now, 0.1, 2400, 'bandpass', 0.28);
          break;
        case 'finish': {
          const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
          const times = [0, 0.09, 0.18, 0.27, 0.39, 0.48];
          const durs = [0.1, 0.1, 0.1, 0.14, 0.09, 0.38];
          notes.forEach((n, idx) => {
            this.playTone(ctx, dest, n, n, now + times[idx], durs[idx], 'square', 0.2);
            this.playTone(ctx, dest, n / 2, n / 2, now + times[idx], durs[idx], 'triangle', 0.18);
          });
          break;
        }
      }
    }
  }
}

export const soundManager = new SoundManager();
