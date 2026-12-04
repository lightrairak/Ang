import {
  CelebrationAudioConfig,
  ComposerState,
  InstrumentType,
  RepeatCount,
  SceneAudioConfig,
} from '../types/birthday';
import { COMPOSER_STEPS, F_MAJOR_PITCHES } from '../utils/composerPresets';
import { getAudioTrack } from '../utils/indexedDb';

type MelodyStep = {
  freq: number;
  bassFreq?: number;
  durationBeats: number;
};

// Full "Happy Birthday" in F Major for Music Box mode
const HAPPY_BIRTHDAY_MELODY: MelodyStep[] = [
  // Happy birthday to you
  { freq: 261.63, bassFreq: 174.61, durationBeats: 0.75 }, // C4
  { freq: 261.63, durationBeats: 0.25 }, // C4
  { freq: 293.66, bassFreq: 174.61, durationBeats: 1 }, // D4
  { freq: 261.63, durationBeats: 1 }, // C4
  { freq: 349.23, bassFreq: 196.0, durationBeats: 1 }, // F4
  { freq: 329.63, bassFreq: 130.81, durationBeats: 2 }, // E4

  // Happy birthday to you
  { freq: 261.63, bassFreq: 130.81, durationBeats: 0.75 }, // C4
  { freq: 261.63, durationBeats: 0.25 }, // C4
  { freq: 293.66, bassFreq: 196.0, durationBeats: 1 }, // D4
  { freq: 261.63, durationBeats: 1 }, // C4
  { freq: 392.0, bassFreq: 130.81, durationBeats: 1 }, // G4
  { freq: 349.23, bassFreq: 174.61, durationBeats: 2 }, // F4

  // Happy birthday dear Sanea
  { freq: 261.63, bassFreq: 174.61, durationBeats: 0.75 }, // C4
  { freq: 261.63, durationBeats: 0.25 }, // C4
  { freq: 523.25, bassFreq: 174.61, durationBeats: 1 }, // C5
  { freq: 440.0, durationBeats: 1 }, // A4
  { freq: 349.23, bassFreq: 233.08, durationBeats: 1 }, // F4
  { freq: 329.63, durationBeats: 1 }, // E4
  { freq: 293.66, bassFreq: 196.0, durationBeats: 1.5 }, // D4

  // Happy birthday to you
  { freq: 466.16, bassFreq: 233.08, durationBeats: 0.75 }, // Bb4
  { freq: 466.16, durationBeats: 0.25 }, // Bb4
  { freq: 440.0, bassFreq: 174.61, durationBeats: 1 }, // A4
  { freq: 349.23, durationBeats: 1 }, // F4
  { freq: 392.0, bassFreq: 130.81, durationBeats: 1 }, // G4
  { freq: 349.23, bassFreq: 174.61, durationBeats: 2.5 }, // F4
];

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: Set<AudioNode> = new Set();
  private activeTimers: Set<number> = new Set();
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private celebrationHtmlAudio: HTMLAudioElement | null = null;
  private celebrationObjectUrl: string | null = null;
  private scenePlaybackToken = 0;
  private celebrationToken = 0;
  private isMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.75;
      this.masterGain.connect(this.ctx.destination);
    }

    return this.ctx;
  }

  public async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      return ctx.state === 'running';
    } catch {
      return false;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx && this.ctx.state !== 'closed') {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.75, this.ctx.currentTime, 0.03);
    }
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.muted = muted;
    }
    if (this.celebrationHtmlAudio) {
      this.celebrationHtmlAudio.muted = muted;
    }
  }

  public getContextState(): AudioContextState | 'unsupported' {
    if (!this.ctx) return 'suspended';
    return this.ctx.state;
  }

  private registerTimer(id: number): number {
    this.activeTimers.add(id);
    return id;
  }

  private clearAllTimers(): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers.clear();
  }

  private stopActiveSynthNodes(): void {
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Already stopped/disconnected
      }
    });
    this.activeNodes.clear();
  }

  private stopHtmlAudio(): void {
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.onended = null;
        this.activeHtmlAudio.onerror = null;
        this.activeHtmlAudio.src = '';
      } catch {
        // Ignore cleanup errors
      }
      this.activeHtmlAudio = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
  }

  public stopCelebration(): void {
    this.celebrationToken += 1;
    if (this.celebrationHtmlAudio) {
      try {
        this.celebrationHtmlAudio.pause();
        this.celebrationHtmlAudio.onended = null;
        this.celebrationHtmlAudio.onerror = null;
        this.celebrationHtmlAudio.src = '';
      } catch {
        // Ignore
      }
      this.celebrationHtmlAudio = null;
    }
    if (this.celebrationObjectUrl) {
      URL.revokeObjectURL(this.celebrationObjectUrl);
      this.celebrationObjectUrl = null;
    }
  }

  public stopAll(): void {
    this.scenePlaybackToken += 1;
    this.clearAllTimers();
    this.stopActiveSynthNodes();
    this.stopHtmlAudio();
  }

  public dispose(): void {
    this.stopAll();
    this.stopCelebration();
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
  }

  /**
   * Synthesize a single musical note using Web Audio API.
   */
  public playNote(
    frequency: number,
    instrument: InstrumentType,
    durationSec = 0.55,
    volume = 0.24,
    startDelaySec = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime + startDelaySec;
    const noteGain = ctx.createGain();
    noteGain.connect(this.masterGain);
    this.activeNodes.add(noteGain);

    if (instrument === 'music_box') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(frequency, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(frequency * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec * 0.65);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(volume, now + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 1.45);

      osc1.connect(noteGain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(noteGain);

      this.activeNodes.add(osc1);
      this.activeNodes.add(osc2);
      this.activeNodes.add(overtoneGain);

      const endAt = now + durationSec * 1.5;
      osc1.start(now);
      osc2.start(now);
      osc1.stop(endAt);
      osc2.stop(endAt);

      osc1.onended = () => {
        this.activeNodes.delete(osc1);
        this.activeNodes.delete(osc2);
        this.activeNodes.delete(overtoneGain);
        this.activeNodes.delete(noteGain);
      };
    } else if (instrument === 'soft_piano') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(frequency, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(frequency * 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(3200, frequency * 4.5), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(500, frequency * 1.6), now + durationSec);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.22, now);
      subGain.gain.exponentialRampToValueAtTime(0.01, now + durationSec * 0.9);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(volume * 1.05, now + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 1.35);

      osc1.connect(filter);
      osc2.connect(subGain);
      subGain.connect(filter);
      filter.connect(noteGain);

      this.activeNodes.add(osc1);
      this.activeNodes.add(osc2);
      this.activeNodes.add(filter);
      this.activeNodes.add(subGain);

      const endAt = now + durationSec * 1.4;
      osc1.start(now);
      osc2.start(now);
      osc1.stop(endAt);
      osc2.stop(endAt);

      osc1.onended = () => {
        this.activeNodes.delete(osc1);
        this.activeNodes.delete(osc2);
        this.activeNodes.delete(filter);
        this.activeNodes.delete(subGain);
        this.activeNodes.delete(noteGain);
      };
    } else {
      // star_bell
      const carrier = ctx.createOscillator();
      const chime = ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(frequency, now);
      chime.type = 'sine';
      chime.frequency.setValueAtTime(frequency * 3, now);

      const chimeGain = ctx.createGain();
      chimeGain.gain.setValueAtTime(0.14, now);
      chimeGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 0.8);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(volume * 0.9, now + 0.008);
      noteGain.gain.exponentialRampToValueAtTime(0.0005, now + durationSec * 1.85);

      carrier.connect(noteGain);
      chime.connect(chimeGain);
      chimeGain.connect(noteGain);

      this.activeNodes.add(carrier);
      this.activeNodes.add(chime);
      this.activeNodes.add(chimeGain);

      const endAt = now + durationSec * 1.9;
      carrier.start(now);
      chime.start(now);
      carrier.stop(endAt);
      chime.stop(endAt);

      carrier.onended = () => {
        this.activeNodes.delete(carrier);
        this.activeNodes.delete(chime);
        this.activeNodes.delete(chimeGain);
        this.activeNodes.delete(noteGain);
      };
    }
  }

  public async playSceneConfig(
    config: SceneAudioConfig,
    composerState: ComposerState,
    onEnded?: () => void
  ): Promise<boolean> {
    this.stopAll();
    const token = this.scenePlaybackToken;

    if (config.source === 'muted') {
      return false;
    }

    await this.unlock();
    if (token !== this.scenePlaybackToken) return false;

    if (config.source === 'music_box') {
      this.runMusicBoxLoop(config.repeatCount, token, onEnded);
      return true;
    }

    if (config.source === 'custom_melody') {
      const hasNotes = composerState.grid.some((row) => row.some(Boolean));
      if (!hasNotes) {
        this.runMusicBoxLoop(config.repeatCount, token, onEnded);
        return true;
      }
      this.runComposerLoop(composerState, config.repeatCount, token, onEnded);
      return true;
    }

    if (config.source === 'library' && config.libraryTrackId) {
      const played = await this.playLibraryTrack(
        config.libraryTrackId,
        config.repeatCount,
        token,
        onEnded
      );
      if (!played && token === this.scenePlaybackToken) {
        // Fallback gently if track was deleted
        this.runMusicBoxLoop(config.repeatCount, token, onEnded);
      }
      return true;
    }

    return false;
  }

  private runMusicBoxLoop(
    repeatCount: RepeatCount,
    token: number,
    onEnded?: () => void
  ): void {
    const beatMs = 460; // ~130 BPM gentle lullaby
    const maxLoops = repeatCount === 'infinite' ? Infinity : repeatCount;

    const schedulePass = (loopIndex: number) => {
      if (token !== this.scenePlaybackToken) return;
      if (loopIndex >= maxLoops) {
        onEnded?.();
        return;
      }

      let elapsedMs = 0;
      HAPPY_BIRTHDAY_MELODY.forEach((step) => {
        const delay = elapsedMs;
        const timerId = window.setTimeout(() => {
          if (token !== this.scenePlaybackToken) return;
          this.playNote(step.freq, 'music_box', (step.durationBeats * beatMs) / 1000, 0.2);
          if (step.bassFreq) {
            this.playNote(step.bassFreq, 'soft_piano', (step.durationBeats * beatMs) / 1000, 0.09);
          }
        }, delay);
        this.registerTimer(timerId);
        elapsedMs += step.durationBeats * beatMs;
      });

      const nextTimer = window.setTimeout(() => {
        schedulePass(loopIndex + 1);
      }, elapsedMs + 650);
      this.registerTimer(nextTimer);
    };

    schedulePass(0);
  }

  private runComposerLoop(
    composer: ComposerState,
    repeatCount: RepeatCount,
    token: number,
    onEnded?: () => void
  ): void {
    const stepMs = (60 / composer.bpm / 2) * 1000; // Eighth-note step resolution
    const maxLoops = repeatCount === 'infinite' ? Infinity : repeatCount;

    const schedulePass = (loopIndex: number) => {
      if (token !== this.scenePlaybackToken) return;
      if (loopIndex >= maxLoops) {
        onEnded?.();
        return;
      }

      for (let step = 0; step < COMPOSER_STEPS; step++) {
        const timerId = window.setTimeout(() => {
          if (token !== this.scenePlaybackToken) return;
          for (let row = 0; row < F_MAJOR_PITCHES.length; row++) {
            if (composer.grid[row]?.[step]) {
              this.playNote(
                F_MAJOR_PITCHES[row].frequency,
                composer.instrument,
                Math.max(0.28, (stepMs / 1000) * 1.8),
                0.2
              );
            }
          }
        }, step * stepMs);
        this.registerTimer(timerId);
      }

      const nextTimer = window.setTimeout(() => {
        schedulePass(loopIndex + 1);
      }, COMPOSER_STEPS * stepMs + 120);
      this.registerTimer(nextTimer);
    };

    schedulePass(0);
  }

  private async playLibraryTrack(
    trackId: string,
    repeatCount: RepeatCount,
    token: number,
    onEnded?: () => void
  ): Promise<boolean> {
    try {
      const track = await getAudioTrack(trackId);
      if (!track || token !== this.scenePlaybackToken) return false;

      const url = URL.createObjectURL(track.blob);
      this.activeObjectUrl = url;
      const audio = new Audio(url);
      audio.muted = this.isMuted;
      audio.preload = 'auto';
      this.activeHtmlAudio = audio;

      let playedCount = 0;
      const maxPlays = repeatCount === 'infinite' ? Infinity : repeatCount;

      audio.onended = () => {
        if (token !== this.scenePlaybackToken) return;
        playedCount += 1;
        if (playedCount < maxPlays) {
          audio.currentTime = 0;
          void audio.play().catch(() => {});
        } else {
          onEnded?.();
        }
      };

      audio.onerror = () => {
        if (token !== this.scenePlaybackToken) return;
        this.stopHtmlAudio();
      };

      await audio.play();
      return true;
    } catch {
      this.stopHtmlAudio();
      return false;
    }
  }

  public async playCelebration(config: CelebrationAudioConfig): Promise<void> {
    this.stopCelebration();
    const token = this.celebrationToken;
    if (config.source === 'silent') return;

    await this.unlock();
    if (token !== this.celebrationToken) return;

    if (config.source === 'chime') {
      const arpeggio = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      for (let rep = 0; rep < config.repeatCount; rep++) {
        const baseDelay = rep * 1100;
        arpeggio.forEach((freq, idx) => {
          const id = window.setTimeout(() => {
            if (token !== this.celebrationToken) return;
            this.playNote(freq, 'star_bell', 0.85, 0.24);
          }, baseDelay + idx * 105);
          this.registerTimer(id);
        });
      }
      return;
    }

    if (config.source === 'library' && config.libraryTrackId) {
      try {
        const track = await getAudioTrack(config.libraryTrackId);
        if (!track || token !== this.celebrationToken) return;
        const url = URL.createObjectURL(track.blob);
        this.celebrationObjectUrl = url;
        const audio = new Audio(url);
        audio.muted = this.isMuted;
        this.celebrationHtmlAudio = audio;

        let count = 0;
        audio.onended = () => {
          if (token !== this.celebrationToken) return;
          count += 1;
          if (count < config.repeatCount) {
            audio.currentTime = 0;
            void audio.play().catch(() => {});
          } else {
            this.stopCelebration();
          }
        };
        await audio.play();
      } catch {
        this.stopCelebration();
      }
    }
  }
}

export const audioEngine = new BirthdayAudioEngine();
