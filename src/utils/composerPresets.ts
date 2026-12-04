import { ComposerState } from '../types/birthday';

export interface PitchNote {
  name: string;
  label: string;
  frequency: number;
}

/**
 * 11 pitches in F Major from C4 up to F5 (ordered top-to-bottom for piano roll display: F5 -> C4)
 */
export const F_MAJOR_PITCHES: PitchNote[] = [
  { name: 'F5', label: 'F5', frequency: 698.46 },
  { name: 'E5', label: 'E5', frequency: 659.25 },
  { name: 'D5', label: 'D5', frequency: 587.33 },
  { name: 'C5', label: 'C5', frequency: 523.25 },
  { name: 'Bb4', label: 'B♭4', frequency: 466.16 },
  { name: 'A4', label: 'A4', frequency: 440.0 },
  { name: 'G4', label: 'G4', frequency: 392.0 },
  { name: 'F4', label: 'F4', frequency: 349.23 },
  { name: 'E4', label: 'E4', frequency: 329.63 },
  { name: 'D4', label: 'D4', frequency: 293.66 },
  { name: 'C4', label: 'C4', frequency: 261.63 },
];

export const COMPOSER_STEPS = 16;

export function createEmptyGrid(): boolean[][] {
  return F_MAJOR_PITCHES.map(() => Array.from({ length: COMPOSER_STEPS }, () => false));
}

function buildGrid(notes: Array<[string, number]>): boolean[][] {
  const grid = createEmptyGrid();
  for (const [pitchName, step] of notes) {
    const rowIdx = F_MAJOR_PITCHES.findIndex((p) => p.name === pitchName);
    if (rowIdx !== -1 && step >= 0 && step < COMPOSER_STEPS) {
      grid[rowIdx][step] = true;
    }
  }
  return grid;
}

export type ComposerPresetId = 'sanrio_lullaby' | 'twinkle_star' | 'happy_birthday' | 'clear';

export const COMPOSER_PRESETS: Record<
  Exclude<ComposerPresetId, 'clear'>,
  { name: string; bpm: number; instrument: ComposerState['instrument']; grid: boolean[][] }
> = {
  sanrio_lullaby: {
    name: 'Sanrio Lullaby',
    bpm: 104,
    instrument: 'music_box',
    grid: buildGrid([
      ['A4', 0],
      ['C5', 1],
      ['F5', 2],
      ['D5', 4],
      ['C5', 5],
      ['Bb4', 6],
      ['A4', 8],
      ['G4', 9],
      ['A4', 10],
      ['Bb4', 11],
      ['C5', 12],
      ['F4', 14],
      ['F4', 0],
      ['C4', 4],
      ['G4', 8],
      ['C4', 12],
    ]),
  },
  twinkle_star: {
    name: 'Twinkle Star',
    bpm: 112,
    instrument: 'star_bell',
    grid: buildGrid([
      ['F4', 0],
      ['F4', 2],
      ['C5', 4],
      ['C5', 6],
      ['D5', 8],
      ['D5', 10],
      ['C5', 12],
      ['Bb4', 14],
      ['A4', 15],
      ['C4', 0],
      ['A4', 4],
      ['Bb4', 8],
      ['F4', 12],
    ]),
  },
  happy_birthday: {
    name: 'Happy Birthday',
    bpm: 116,
    instrument: 'soft_piano',
    grid: buildGrid([
      ['C4', 0],
      ['C4', 1],
      ['D4', 2],
      ['C4', 4],
      ['F4', 6],
      ['E4', 8],
      ['C4', 10],
      ['C4', 11],
      ['D4', 12],
      ['C4', 13],
      ['G4', 14],
      ['F4', 15],
      ['F4', 6],
      ['C5', 8],
      ['Bb4', 14],
      ['A4', 15],
    ]),
  },
};
