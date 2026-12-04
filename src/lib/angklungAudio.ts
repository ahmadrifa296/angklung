export type PlayMode = "kurulung" | "centok";
export type OctaveMultiplier = 1 | 2;

export interface AngklungNote {
  id: string;
  label: string;
  frequency: number;
  isSharp: boolean;
  keyHint: string;
  heightPercent: number;
}

export const ANGKLUNG_NOTES: readonly AngklungNote[] = [
  { id: "A3", label: "A", frequency: 220.0, isSharp: false, keyHint: "A", heightPercent: 100 },
  { id: "A#3", label: "A#", frequency: 233.08, isSharp: true, keyHint: "W", heightPercent: 96 },
  { id: "B3", label: "B", frequency: 246.94, isSharp: false, keyHint: "S", heightPercent: 92 },
  { id: "C4", label: "C", frequency: 261.63, isSharp: false, keyHint: "D", heightPercent: 88 },
  { id: "C#4", label: "C#", frequency: 277.18, isSharp: true, keyHint: "R", heightPercent: 84 },
  { id: "D4", label: "D", frequency: 293.66, isSharp: false, keyHint: "F", heightPercent: 80 },
  { id: "D#4", label: "D#", frequency: 311.13, isSharp: true, keyHint: "T", heightPercent: 76 },
  { id: "E4", label: "E", frequency: 329.63, isSharp: false, keyHint: "G", heightPercent: 72 },
  { id: "F4", label: "F", frequency: 349.23, isSharp: false, keyHint: "H", heightPercent: 68 },
  { id: "F#4", label: "F#", frequency: 369.99, isSharp: true, keyHint: "U", heightPercent: 64 },
  { id: "G4", label: "G", frequency: 392.0, isSharp: false, keyHint: "J", heightPercent: 60 },
  { id: "G#4", label: "G#", frequency: 415.3, isSharp: true, keyHint: "I", heightPercent: 56 },
  { id: "A4", label: "A'", frequency: 440.0, isSharp: false, keyHint: "K", heightPercent: 52 },
] as const;

interface SampleMapping {
  fileIndex: number;
  playbackRate: number;
}

/**
 * Pitch-verified mapping of /audio/1.mp3..13.mp3:
 * 1=A4 (440 Hz), 2=A#4 (466 Hz), 3=B4 (494 Hz),
 * 4=C4 (262 Hz), 5=C5 (523 Hz), 6=C#4 (277 Hz),
 * 7=D4 (294 Hz), 8=D#4 (311 Hz), 9=E4 (330 Hz),
 * 10=F4 (349 Hz), 11=F#4 (370 Hz), 12=G4 (392 Hz),
 * 13=G#4 (415 Hz).
 */
const SAMPLE_MAP: Record<string, Record<OctaveMultiplier, SampleMapping>> = {
  A3: { 1: { fileIndex: 1, playbackRate: 0.5 }, 2: { fileIndex: 1, playbackRate: 1 } },
  "A#3": { 1: { fileIndex: 2, playbackRate: 0.5 }, 2: { fileIndex: 2, playbackRate: 1 } },
  B3: { 1: { fileIndex: 3, playbackRate: 0.5 }, 2: { fileIndex: 3, playbackRate: 1 } },
  C4: { 1: { fileIndex: 4, playbackRate: 1 }, 2: { fileIndex: 5, playbackRate: 1 } },
  "C#4": { 1: { fileIndex: 6, playbackRate: 1 }, 2: { fileIndex: 6, playbackRate: 2 } },
  D4: { 1: { fileIndex: 7, playbackRate: 1 }, 2: { fileIndex: 7, playbackRate: 2 } },
  "D#4": { 1: { fileIndex: 8, playbackRate: 1 }, 2: { fileIndex: 8, playbackRate: 2 } },
  E4: { 1: { fileIndex: 9, playbackRate: 1 }, 2: { fileIndex: 9, playbackRate: 2 } },
  F4: { 1: { fileIndex: 10, playbackRate: 1 }, 2: { fileIndex: 10, playbackRate: 2 } },
  "F#4": { 1: { fileIndex: 11, playbackRate: 1 }, 2: { fileIndex: 11, playbackRate: 2 } },
  G4: { 1: { fileIndex: 12, playbackRate: 1 }, 2: { fileIndex: 12, playbackRate: 2 } },
  "G#4": { 1: { fileIndex: 13, playbackRate: 1 }, 2: { fileIndex: 13, playbackRate: 2 } },
  A4: { 1: { fileIndex: 1, playbackRate: 1 }, 2: { fileIndex: 1, playbackRate: 2 } },
  "A#4": { 1: { fileIndex: 2, playbackRate: 1 }, 2: { fileIndex: 2, playbackRate: 2 } },
};

const AUDIO_FILE_INDICES = Array.from({ length: 13 }, (_, i) => i + 1);
const TARGET_SAMPLE_RMS = 0.16;
const KURULUNG_SYNTH_INTERVAL_MS = 58;
const WOOD_OVERTONE_RATIO = 3.01;
const CENTOK_SAMPLE_SLICE_SEC = 0.138;

interface WebkitWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

interface DecodedSample {
  buffer: AudioBuffer;
  gainScale: number;
}

interface ActiveSampleVoice {
  sources: Set<AudioBufferSourceNode>;
  voiceGain: GainNode;
  loopStartTimer: ReturnType<typeof setTimeout> | null;
  loopInterval: ReturnType<typeof setInterval> | null;
}

function computeGainScale(buffer: AudioBuffer): number {
  const ch = buffer.getChannelData(0);
  if (ch.length === 0) return 1;
  let sumSq = 0;
  const stride = 4;
  let count = 0;
  for (let i = 0; i < ch.length; i += stride) {
    sumSq += ch[i] * ch[i];
    count += 1;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, count));
  if (rms <= 0.001) return 1;
  return Math.min(1.4, Math.max(0.75, TARGET_SAMPLE_RMS / rms));
}

/**
 * Web Audio API engine that plays real recorded bamboo angklung samples (/audio/1.mp3..13.mp3)
 * with RMS loudness normalization, seamless Kurulung crossfade looping, crisp Centok slicing,
 * and a pure 3-oscillator bamboo synthesizer fallback when samples are unavailable.
 */
export class AngklungAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  private rawBuffers = new Map<number, ArrayBuffer>();
  private decodedSamples = new Map<number, DecodedSample>();
  private inFlightFetches = new Map<number, Promise<ArrayBuffer | null>>();
  private inFlightDecodes = new Map<number, Promise<DecodedSample | null>>();
  private preloadStarted = false;
  private isDisposed = false;

  private pendingTokenSeq = 0;
  private pendingStartRequests = new Map<
    string,
    { token: number; mode: PlayMode }
  >();

  private activeSampleVoices = new Map<string, ActiveSampleVoice>();
  private activeSynthIntervals = new Map<string, ReturnType<typeof setInterval>>();
  private disconnectTimers = new Set<ReturnType<typeof setTimeout>>();

  private fetchSampleBytes(fileIndex: number): Promise<ArrayBuffer | null> {
    const cached = this.rawBuffers.get(fileIndex);
    if (cached) {
      return Promise.resolve(cached);
    }

    const existing = this.inFlightFetches.get(fileIndex);
    if (existing) {
      return existing;
    }

    const req = fetch(`/audio/${fileIndex}.mp3`)
      .then(async (res) => {
        if (!res.ok) return null;
        const buf = await res.arrayBuffer();
        if (!this.isDisposed) {
          this.rawBuffers.set(fileIndex, buf);
        }
        return buf;
      })
      .catch(() => null)
      .finally(() => {
        this.inFlightFetches.delete(fileIndex);
      });

    this.inFlightFetches.set(fileIndex, req);
    return req;
  }

  private decodeSingleSample(
    ctx: AudioContext,
    fileIndex: number
  ): Promise<DecodedSample | null> {
    const cached = this.decodedSamples.get(fileIndex);
    if (cached) {
      return Promise.resolve(cached);
    }

    const existing = this.inFlightDecodes.get(fileIndex);
    if (existing) {
      return existing;
    }

    const task = this.fetchSampleBytes(fileIndex)
      .then(async (raw) => {
        if (!raw || this.isDisposed || ctx.state === "closed") {
          return null;
        }
        // Pass a copy because decodeAudioData detaches the ArrayBuffer it receives.
        const decoded = await ctx.decodeAudioData(raw.slice(0));
        if (this.isDisposed) {
          return null;
        }
        const sample: DecodedSample = {
          buffer: decoded,
          gainScale: computeGainScale(decoded),
        };
        this.decodedSamples.set(fileIndex, sample);
        return sample;
      })
      .catch(() => null)
      .finally(() => {
        this.inFlightDecodes.delete(fileIndex);
      });

    this.inFlightDecodes.set(fileIndex, task);
    return task;
  }

  /**
   * Pre-fetches all 13 MP3 sample files into memory before the first user interaction.
   */
  public preload(): void {
    if (typeof window === "undefined" || this.isDisposed || this.preloadStarted) {
      return;
    }
    this.preloadStarted = true;
    for (const index of AUDIO_FILE_INDICES) {
      void this.fetchSampleBytes(index);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined" || this.isDisposed) {
      return null;
    }

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }

      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(16, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, ctx.currentTime);
      compressor.release.setValueAtTime(0.12, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.85, ctx.currentTime);

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.compressor = compressor;

      this.preload();
      // Warm up decoding for all 13 files in background once AudioContext exists.
      for (const index of AUDIO_FILE_INDICES) {
        void this.decodeSingleSample(ctx, index);
      }
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private playSampleCentok(
    ctx: AudioContext,
    sample: DecodedSample,
    playbackRate: number,
    volumeMultiplier = 1
  ): void {
    if (!this.masterGain || this.isDisposed) return;
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = sample.buffer;
    source.playbackRate.setValueAtTime(playbackRate, now);

    // Slice only the initial bamboo strike (before the 2nd kurulung shake at ~145ms sample time).
    const realSliceSec = Math.min(
      0.26,
      Math.max(0.095, CENTOK_SAMPLE_SLICE_SEC / playbackRate)
    );
    const holdEnd = now + realSliceSec * 0.42;
    const fadeEnd = now + realSliceSec;
    const targetGain = sample.gainScale * 1.15 * volumeMultiplier;

    const tapGain = ctx.createGain();
    tapGain.gain.setValueAtTime(0.0001, now);
    tapGain.gain.linearRampToValueAtTime(targetGain, now + 0.005);
    tapGain.gain.setValueAtTime(targetGain, holdEnd);
    tapGain.gain.exponentialRampToValueAtTime(0.0005, fadeEnd);

    source.connect(tapGain);
    tapGain.connect(this.masterGain);

    source.start(now, 0);
    source.stop(fadeEnd + 0.02);

    source.onended = () => {
      source.disconnect();
      tapGain.disconnect();
    };
  }

  private playSampleKurulung(
    ctx: AudioContext,
    noteId: string,
    sample: DecodedSample,
    playbackRate: number,
    volumeMultiplier = 1
  ): void {
    if (!this.masterGain || this.isDisposed) return;

    const now = ctx.currentTime;
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(
      sample.gainScale * volumeMultiplier,
      now + 0.012
    );
    voiceGain.connect(this.masterGain);

    const voice: ActiveSampleVoice = {
      sources: new Set(),
      voiceGain,
      loopStartTimer: null,
      loopInterval: null,
    };
    this.activeSampleVoices.set(noteId, voice);

    const bufferDur = sample.buffer.duration;
    const initialRealDur = Math.max(0.45, bufferDur / playbackRate);
    const crossfadeSec = Math.min(0.22, initialRealDur * 0.16);
    const loopOffsetSec = Math.min(0.18, bufferDur * 0.1);
    const loopRealDur = Math.max(
      0.4,
      (bufferDur - loopOffsetSec) / playbackRate
    );

    const spawnSegment = (
      offsetSec: number,
      segRealDur: number,
      fadeInSec: number
    ) => {
      if (!this.activeSampleVoices.has(noteId) || this.isDisposed) return;
      const t0 = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = sample.buffer;
      src.playbackRate.setValueAtTime(playbackRate, t0);

      const segGain = ctx.createGain();
      if (fadeInSec > 0) {
        segGain.gain.setValueAtTime(0.0001, t0);
        segGain.gain.linearRampToValueAtTime(1, t0 + fadeInSec);
      } else {
        segGain.gain.setValueAtTime(1, t0);
      }

      const fadeOutStart = Math.max(t0 + fadeInSec, t0 + segRealDur - crossfadeSec);
      const stopAt = t0 + segRealDur;
      segGain.gain.setValueAtTime(1, fadeOutStart);
      segGain.gain.linearRampToValueAtTime(0.0001, stopAt);

      src.connect(segGain);
      segGain.connect(voiceGain);

      voice.sources.add(src);
      src.onended = () => {
        voice.sources.delete(src);
        src.disconnect();
        segGain.disconnect();
      };

      src.start(t0, offsetSec);
      src.stop(stopAt + 0.02);
    };

    spawnSegment(0, initialRealDur, 0);

    const initialStepMs = Math.max(
      180,
      Math.round((initialRealDur - crossfadeSec) * 1000)
    );
    const loopStepMs = Math.max(
      180,
      Math.round((loopRealDur - crossfadeSec) * 1000)
    );

    voice.loopStartTimer = setTimeout(() => {
      const currentVoice = this.activeSampleVoices.get(noteId);
      if (!currentVoice || this.isDisposed) return;
      currentVoice.loopStartTimer = null;

      spawnSegment(loopOffsetSec, loopRealDur, crossfadeSec);
      currentVoice.loopInterval = setInterval(() => {
        if (!this.activeSampleVoices.has(noteId) || this.isDisposed) {
          if (currentVoice.loopInterval !== null) {
            clearInterval(currentVoice.loopInterval);
            currentVoice.loopInterval = null;
          }
          return;
        }
        spawnSegment(loopOffsetSec, loopRealDur, crossfadeSec);
      }, loopStepMs);
    }, initialStepMs);
  }

  private triggerSynthStrike(
    baseFrequency: number,
    octave: OctaveMultiplier,
    velocity: number,
    durationSec: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isDisposed) {
      return;
    }

    const now = ctx.currentTime;
    const freq = baseFrequency * octave;
    const microDetuneCents = (Math.random() - 0.5) * 4;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.85, now);

    const bambooFilter = ctx.createBiquadFilter();
    bambooFilter.type = "lowpass";
    bambooFilter.frequency.setValueAtTime(Math.min(freq * 5, 4800), now);
    bambooFilter.Q.setValueAtTime(1.2, now);

    const oscFundamental = ctx.createOscillator();
    oscFundamental.type = "triangle";
    oscFundamental.frequency.setValueAtTime(freq, now);
    oscFundamental.detune.setValueAtTime(microDetuneCents, now);

    const fundGain = ctx.createGain();
    fundGain.gain.setValueAtTime(0.0001, now);
    fundGain.gain.linearRampToValueAtTime(0.42 * velocity, now + 0.007);
    fundGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    const oscOctave = ctx.createOscillator();
    oscOctave.type = "sine";
    oscOctave.frequency.setValueAtTime(freq * 2, now);
    oscOctave.detune.setValueAtTime(microDetuneCents * 0.7, now);

    const octGain = ctx.createGain();
    octGain.gain.setValueAtTime(0.0001, now);
    octGain.gain.linearRampToValueAtTime(0.24 * velocity, now + 0.005);
    octGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 0.85);

    const oscOvertone = ctx.createOscillator();
    oscOvertone.type = "sine";
    oscOvertone.frequency.setValueAtTime(freq * WOOD_OVERTONE_RATIO, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(0.18 * velocity, now + 0.003);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.065);

    oscFundamental.connect(fundGain);
    oscOctave.connect(octGain);
    oscOvertone.connect(overtoneGain);

    fundGain.connect(bambooFilter);
    octGain.connect(bambooFilter);
    overtoneGain.connect(bambooFilter);

    bambooFilter.connect(noteGain);
    noteGain.connect(this.masterGain);

    const stopAt = now + durationSec + 0.03;
    oscFundamental.start(now);
    oscOctave.start(now);
    oscOvertone.start(now);

    oscOvertone.stop(now + 0.085);
    oscOctave.stop(stopAt);
    oscFundamental.stop(stopAt);

    oscFundamental.onended = () => {
      oscFundamental.disconnect();
      oscOctave.disconnect();
      oscOvertone.disconnect();
      fundGain.disconnect();
      octGain.disconnect();
      overtoneGain.disconnect();
      bambooFilter.disconnect();
      noteGain.disconnect();
    };
  }

  private startSynthFallback(
    noteId: string,
    baseFrequency: number,
    mode: PlayMode,
    octave: OctaveMultiplier,
    volumeMultiplier = 1
  ): void {
    if (mode === "centok") {
      this.triggerSynthStrike(baseFrequency, octave, 0.96 * volumeMultiplier, 0.36);
      return;
    }

    this.triggerSynthStrike(
      baseFrequency,
      octave,
      (0.88 + Math.random() * 0.12) * volumeMultiplier,
      0.19
    );

    let step = 0;
    const intervalId = setInterval(() => {
      step += 1;
      const cadenceAccent = step % 2 === 0 ? 0.94 : 0.78;
      const organicVelocity = Math.min(
        1,
        cadenceAccent * (0.82 + Math.random() * 0.26) * volumeMultiplier
      );
      this.triggerSynthStrike(baseFrequency, octave, organicVelocity, 0.16);
    }, KURULUNG_SYNTH_INTERVAL_MS);

    this.activeSynthIntervals.set(noteId, intervalId);
  }

  /**
   * Starts playing a note using decoded recorded samples, decoding on demand on the
   * very first gesture or falling back to synthesis if audio files are unavailable.
   */
  public startNote(
    noteId: string,
    baseFrequency: number,
    mode: PlayMode,
    octave: OctaveMultiplier,
    volumeMultiplier = 1
  ): void {
    this.stopNote(noteId);

    const ctx = this.ensureContext();
    if (!ctx) return;

    const mapping = SAMPLE_MAP[noteId]?.[octave];
    if (!mapping) {
      this.startSynthFallback(
        noteId,
        baseFrequency,
        mode,
        octave,
        volumeMultiplier
      );
      return;
    }

    const cached = this.decodedSamples.get(mapping.fileIndex);
    if (cached) {
      if (mode === "centok") {
        this.playSampleCentok(ctx, cached, mapping.playbackRate, volumeMultiplier);
      } else {
        this.playSampleKurulung(
          ctx,
          noteId,
          cached,
          mapping.playbackRate,
          volumeMultiplier
        );
      }
      return;
    }

    // Decode just-in-time for the first click (takes only a few milliseconds).
    this.pendingTokenSeq += 1;
    const token = this.pendingTokenSeq;
    this.pendingStartRequests.set(noteId, { token, mode });

    void this.decodeSingleSample(ctx, mapping.fileIndex).then((sample) => {
      const pending = this.pendingStartRequests.get(noteId);
      if (!pending || pending.token !== token || this.isDisposed) {
        return;
      }
      this.pendingStartRequests.delete(noteId);

      if (sample) {
        if (mode === "centok") {
          this.playSampleCentok(ctx, sample, mapping.playbackRate, volumeMultiplier);
        } else {
          this.playSampleKurulung(
            ctx,
            noteId,
            sample,
            mapping.playbackRate,
            volumeMultiplier
          );
        }
      } else {
        this.startSynthFallback(
          noteId,
          baseFrequency,
          mode,
          octave,
          volumeMultiplier
        );
      }
    });
  }

  /**
   * Smoothly stops any sustained note playback and clears associated timers.
   */
  public stopNote(noteId: string): void {
    const pending = this.pendingStartRequests.get(noteId);
    // Cancel pending kurulung starts if released before decode finished; allow centok taps to complete.
    if (pending && pending.mode === "kurulung") {
      this.pendingStartRequests.delete(noteId);
    }

    const synthInterval = this.activeSynthIntervals.get(noteId);
    if (synthInterval !== undefined) {
      clearInterval(synthInterval);
      this.activeSynthIntervals.delete(noteId);
    }

    const voice = this.activeSampleVoices.get(noteId);
    if (voice) {
      this.activeSampleVoices.delete(noteId);
      if (voice.loopStartTimer !== null) {
        clearTimeout(voice.loopStartTimer);
        voice.loopStartTimer = null;
      }
      if (voice.loopInterval !== null) {
        clearInterval(voice.loopInterval);
        voice.loopInterval = null;
      }

      const ctx = this.ctx;
      if (ctx && ctx.state !== "closed") {
        const now = ctx.currentTime;
        const releaseSec = 0.085;
        voice.voiceGain.gain.cancelScheduledValues(now);
        voice.voiceGain.gain.setValueAtTime(
          Math.max(0.0001, voice.voiceGain.gain.value),
          now
        );
        voice.voiceGain.gain.linearRampToValueAtTime(0.0001, now + releaseSec);

        for (const src of voice.sources) {
          try {
            src.stop(now + releaseSec + 0.015);
          } catch {
            // Source already stopped.
          }
        }
        const disconnectTimer = setTimeout(() => {
          this.disconnectTimers.delete(disconnectTimer);
          voice.voiceGain.disconnect();
        }, Math.round((releaseSec + 0.05) * 1000));
        this.disconnectTimers.add(disconnectTimer);
      } else {
        voice.voiceGain.disconnect();
      }
    }
  }

  /**
   * Stops all active notes immediately.
   */
  public stopAll(): void {
    this.pendingStartRequests.clear();
    for (const noteId of Array.from(this.activeSynthIntervals.keys())) {
      this.stopNote(noteId);
    }
    for (const noteId of Array.from(this.activeSampleVoices.keys())) {
      this.stopNote(noteId);
    }
  }

  /**
   * Stops all active voices/timers and releases the AudioContext on unmount.
   */
  public dispose(): void {
    this.isDisposed = true;
    this.stopAll();
    for (const timer of this.disconnectTimers) {
      clearTimeout(timer);
    }
    this.disconnectTimers.clear();
    this.rawBuffers.clear();
    this.decodedSamples.clear();
    this.inFlightFetches.clear();
    this.inFlightDecodes.clear();
    if (this.masterGain) {
      this.masterGain.disconnect();
      this.masterGain = null;
    }
    if (this.compressor) {
      this.compressor.disconnect();
      this.compressor = null;
    }
    if (this.ctx) {
      if (this.ctx.state !== "closed") {
        void this.ctx.close();
      }
      this.ctx = null;
    }
  }
}
