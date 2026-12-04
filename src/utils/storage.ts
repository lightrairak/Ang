import { AudioSettings, ComposerState } from '../types/birthday';
import { COMPOSER_PRESETS } from './composerPresets';

const AUDIO_SETTINGS_KEY = 'sanea_16th_audio_settings_v1';
const COMPOSER_STATE_KEY = 'sanea_16th_composer_state_v1';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  masterMuted: false,
  scenes: {
    cake: {
      source: 'music_box',
      libraryTrackId: null,
      repeatCount: 'infinite',
    },
    envelope: {
      source: 'music_box',
      libraryTrackId: null,
      repeatCount: 'infinite',
    },
    letter: {
      source: 'music_box',
      libraryTrackId: null,
      repeatCount: 'infinite',
    },
  },
  celebration: {
    source: 'chime',
    libraryTrackId: null,
    repeatCount: 1,
  },
};

export const DEFAULT_COMPOSER_STATE: ComposerState = {
  bpm: COMPOSER_PRESETS.sanrio_lullaby.bpm,
  instrument: COMPOSER_PRESETS.sanrio_lullaby.instrument,
  grid: COMPOSER_PRESETS.sanrio_lullaby.grid.map((row) => [...row]),
};

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = window.localStorage.getItem(AUDIO_SETTINGS_KEY);
    if (!raw) return DEFAULT_AUDIO_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      masterMuted: Boolean(parsed.masterMuted),
      scenes: {
        cake: { ...DEFAULT_AUDIO_SETTINGS.scenes.cake, ...(parsed.scenes?.cake ?? {}) },
        envelope: { ...DEFAULT_AUDIO_SETTINGS.scenes.envelope, ...(parsed.scenes?.envelope ?? {}) },
        letter: { ...DEFAULT_AUDIO_SETTINGS.scenes.letter, ...(parsed.scenes?.letter ?? {}) },
      },
      celebration: {
        ...DEFAULT_AUDIO_SETTINGS.celebration,
        ...(parsed.celebration ?? {}),
      },
    };
  } catch {
    return DEFAULT_AUDIO_SETTINGS;
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  try {
    window.localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadComposerState(): ComposerState {
  try {
    const raw = window.localStorage.getItem(COMPOSER_STATE_KEY);
    if (!raw) return DEFAULT_COMPOSER_STATE;
    const parsed = JSON.parse(raw) as Partial<ComposerState>;
    const validGrid =
      Array.isArray(parsed.grid) &&
      parsed.grid.length === 11 &&
      parsed.grid.every((r) => Array.isArray(r) && r.length === 16);

    return {
      bpm:
        typeof parsed.bpm === 'number' && parsed.bpm >= 80 && parsed.bpm <= 170
          ? parsed.bpm
          : DEFAULT_COMPOSER_STATE.bpm,
      instrument:
        parsed.instrument === 'music_box' ||
        parsed.instrument === 'soft_piano' ||
        parsed.instrument === 'star_bell'
          ? parsed.instrument
          : DEFAULT_COMPOSER_STATE.instrument,
      grid: validGrid
        ? (parsed.grid as boolean[][]).map((row) => row.map(Boolean))
        : DEFAULT_COMPOSER_STATE.grid.map((row) => [...row]),
    };
  } catch {
    return DEFAULT_COMPOSER_STATE;
  }
}

export function saveComposerState(state: ComposerState): void {
  try {
    window.localStorage.setItem(COMPOSER_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
