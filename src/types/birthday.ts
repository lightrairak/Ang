export type SceneId = 'cake' | 'envelope' | 'letter';

export type SceneAudioSource = 'music_box' | 'custom_melody' | 'library' | 'muted';

export type RepeatCount = 1 | 2 | 3 | 5 | 'infinite';

export type CelebrationSource = 'chime' | 'library' | 'silent';

export type CelebrationRepeat = 1 | 2 | 3;

export type InstrumentType = 'music_box' | 'soft_piano' | 'star_bell';

export interface SceneAudioConfig {
  source: SceneAudioSource;
  libraryTrackId: string | null;
  repeatCount: RepeatCount;
}

export interface CelebrationAudioConfig {
  source: CelebrationSource;
  libraryTrackId: string | null;
  repeatCount: CelebrationRepeat;
}

export interface AudioSettings {
  masterMuted: boolean;
  scenes: Record<SceneId, SceneAudioConfig>;
  celebration: CelebrationAudioConfig;
}

export interface ComposerState {
  bpm: number;
  instrument: InstrumentType;
  /** 11 rows (index 0 = F5 ... index 10 = C4) x 16 columns (steps 0..15) */
  grid: boolean[][];
}

export interface StoredAudioTrack {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  duration: number;
  sourceType: 'upload' | 'recording';
  createdAt: number;
  blob: Blob;
}

export interface AudioTrackMetadata {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  duration: number;
  sourceType: 'upload' | 'recording';
  createdAt: number;
}
