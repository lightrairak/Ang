import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Trash2 } from 'lucide-react';
import { audioEngine } from '../../services/audioEngine';
import { ComposerState, InstrumentType } from '../../types/birthday';
import {
  COMPOSER_PRESETS,
  COMPOSER_STEPS,
  ComposerPresetId,
  createEmptyGrid,
  F_MAJOR_PITCHES,
} from '../../utils/composerPresets';

interface MusicComposerTabProps {
  composer: ComposerState;
  onChangeComposer: React.Dispatch<React.SetStateAction<ComposerState>>;
}

const INSTRUMENTS: Array<{ id: InstrumentType; label: string }> = [
  { id: 'music_box', label: 'กล่องดนตรี' },
  { id: 'soft_piano', label: 'เปียโนนุ่มๆ' },
  { id: 'star_bell', label: 'กระดิ่งดาว' },
];

export const MusicComposerTab: React.FC<MusicComposerTabProps> = ({
  composer,
  onChangeComposer,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [playhead, setPlayhead] = useState<number>(-1);

  const composerRef = useRef(composer);
  composerRef.current = composer;
  const stepRef = useRef(0);
  const intervalRef = useRef<number | null>(null);

  const clearSequencerInterval = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearSequencerInterval();
    };
  }, []);

  const triggerStepNotes = (stepIdx: number) => {
    const cur = composerRef.current;
    const stepDurSec = Math.max(0.28, (60 / cur.bpm / 2) * 1.8);
    for (let row = 0; row < F_MAJOR_PITCHES.length; row++) {
      if (cur.grid[row]?.[stepIdx]) {
        audioEngine.playNote(F_MAJOR_PITCHES[row].frequency, cur.instrument, stepDurSec, 0.22);
      }
    }
  };

  // Restart interval cleanly when BPM changes while actively playing
  useEffect(() => {
    if (!isPlaying || isPaused) {
      clearSequencerInterval();
      return;
    }

    const stepMs = (60 / composer.bpm / 2) * 1000;
    clearSequencerInterval();

    intervalRef.current = window.setInterval(() => {
      const nextStep = (stepRef.current + 1) % COMPOSER_STEPS;
      stepRef.current = nextStep;
      setPlayhead(nextStep);
      triggerStepNotes(nextStep);
    }, stepMs);

    return () => {
      clearSequencerInterval();
    };
  }, [composer.bpm, isPaused, isPlaying]);

  const handlePlay = async () => {
    await audioEngine.unlock();
    audioEngine.setMuted(false);
    // Stop background scene music so user hears composer clearly
    audioEngine.stopAll();

    if (!isPlaying) {
      stepRef.current = 0;
      setPlayhead(0);
      triggerStepNotes(0);
      setIsPlaying(true);
      setIsPaused(false);
    } else if (isPaused) {
      setIsPaused(false);
    }
  };

  const handlePause = () => {
    if (!isPlaying) return;
    setIsPaused(true);
  };

  const handleStop = () => {
    clearSequencerInterval();
    setIsPlaying(false);
    setIsPaused(false);
    stepRef.current = 0;
    setPlayhead(-1);
  };

  const handleToggleCell = async (rowIdx: number, stepIdx: number) => {
    const currentlyActive = composer.grid[rowIdx][stepIdx];
    const nextActive = !currentlyActive;

    if (nextActive) {
      await audioEngine.unlock();
      audioEngine.setMuted(false);
      audioEngine.playNote(F_MAJOR_PITCHES[rowIdx].frequency, composer.instrument, 0.45, 0.25);
    }

    onChangeComposer((prev) => ({
      ...prev,
      grid: prev.grid.map((row, r) =>
        r === rowIdx ? row.map((cell, c) => (c === stepIdx ? nextActive : cell)) : row
      ),
    }));
  };

  const handlePreset = (presetId: ComposerPresetId) => {
    if (presetId === 'clear') {
      handleStop();
      onChangeComposer((prev) => ({
        ...prev,
        grid: createEmptyGrid(),
      }));
      return;
    }
    const preset = COMPOSER_PRESETS[presetId];
    onChangeComposer({
      bpm: preset.bpm,
      instrument: preset.instrument,
      grid: preset.grid.map((row) => [...row]),
    });
  };

  return (
    <div className="space-y-4">
      {/* Transport + BPM + Instrument Controls */}
      <div className="rounded-2xl bg-white border border-pink-100 p-3.5 sm:p-4 space-y-3.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Play / Pause / Stop */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handlePlay()}
              disabled={isPlaying && !isPaused}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#C84B82] hover:brightness-105 disabled:opacity-55 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play</span>
            </button>
            <button
              type="button"
              onClick={handlePause}
              disabled={!isPlaying || isPaused}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 disabled:opacity-45 text-[#C84B82] border border-pink-200 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              disabled={!isPlaying && playhead === -1}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 text-[#5A3B4D] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop</span>
            </button>
          </div>

          {/* BPM Slider */}
          <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#5A3B4D]">
            <span>ความเร็ว</span>
            <input
              type="range"
              min={80}
              max={170}
              value={composer.bpm}
              onChange={(e) =>
                onChangeComposer((prev) => ({ ...prev, bpm: Number(e.target.value) }))
              }
              className="w-28 sm:w-36 accent-[#C84B82] cursor-pointer"
              aria-label="ปรับ BPM"
            />
            <span className="tabular-nums font-bold text-[#C84B82] min-w-[60px] text-right">
              {composer.bpm} BPM
            </span>
          </label>
        </div>

        {/* Instruments & Presets */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-pink-50">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-[#5A3B4D]/75 mr-1">เสียงเครื่องดนตรี:</span>
            {INSTRUMENTS.map((inst) => {
              const active = composer.instrument === inst.id;
              return (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() =>
                    onChangeComposer((prev) => ({ ...prev, instrument: inst.id }))
                  }
                  className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#5A3B4D] text-white'
                      : 'bg-pink-50/70 text-[#5A3B4D] hover:bg-pink-100'
                  }`}
                >
                  {inst.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePreset('sanrio_lullaby')}
              className="min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-medium bg-purple-50 hover:bg-purple-100 text-[#6F4AA1] border border-purple-200/70"
            >
              Sanrio Lullaby
            </button>
            <button
              type="button"
              onClick={() => handlePreset('twinkle_star')}
              className="min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-medium bg-sky-50 hover:bg-sky-100 text-[#3B6D8C] border border-sky-200/70"
            >
              Twinkle Star
            </button>
            <button
              type="button"
              onClick={() => handlePreset('happy_birthday')}
              className="min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-medium bg-pink-50 hover:bg-pink-100 text-[#C84B82] border border-pink-200/70"
            >
              Happy Birthday
            </button>
            <button
              type="button"
              onClick={() => handlePreset('clear')}
              className="min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-medium bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>ล้างโน้ต</span>
            </button>
          </div>
        </div>
      </div>

      {/* 16-Step x 11-Pitch F Major Sequencer Grid */}
      <div className="rounded-2xl bg-white border border-pink-100 p-3 shadow-xs">
        <div className="flex items-center justify-between text-xs text-[#5A3B4D]/75 mb-2 px-1">
          <span>คีย์ F Major (C4 – F5) · แตะช่องเพื่อวางหรือลบโน้ต</span>
          <span className="tabular-nums">16 จังหวะ</span>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="min-w-[540px] space-y-1">
            {/* Step Header Numbers */}
            <div className="grid grid-cols-[44px_repeat(16,minmax(0,1fr))] gap-1 items-center mb-1">
              <div />
              {Array.from({ length: COMPOSER_STEPS }, (_, idx) => {
                const isHead = playhead === idx;
                return (
                  <div
                    key={idx}
                    className={`text-center text-[11px] font-medium tabular-nums py-0.5 rounded-md transition-colors ${
                      isHead
                        ? 'bg-[#C84B82] text-white font-bold'
                        : idx % 4 === 0
                        ? 'text-[#C84B82] font-semibold'
                        : 'text-[#5A3B4D]/55'
                    }`}
                  >
                    {idx + 1}
                  </div>
                );
              })}
            </div>

            {/* 11 Pitch Rows */}
            {F_MAJOR_PITCHES.map((pitch, rowIdx) => (
              <div
                key={pitch.name}
                className="grid grid-cols-[44px_repeat(16,minmax(0,1fr))] gap-1 items-center"
              >
                <span className="text-[11px] font-semibold text-[#5A3B4D] tabular-nums pr-1 text-right">
                  {pitch.label}
                </span>

                {composer.grid[rowIdx].map((active, stepIdx) => {
                  const isHead = playhead === stepIdx;
                  const isBeatDivider = stepIdx % 4 === 0;
                  return (
                    <button
                      key={stepIdx}
                      type="button"
                      onClick={() => void handleToggleCell(rowIdx, stepIdx)}
                      aria-label={`${pitch.label} จังหวะที่ ${stepIdx + 1} ${active ? 'เปิดอยู่' : 'ปิดอยู่'}`}
                      aria-pressed={active}
                      className={`h-7 sm:h-8 rounded-lg border transition-all active:scale-95 ${
                        active
                          ? isHead
                            ? 'bg-[#C84B82] border-[#9E3163] shadow-sm scale-[1.03]'
                            : 'bg-gradient-to-br from-[#FF8BC0] to-[#E25A98] border-[#C84B82]/60 shadow-2xs'
                          : isHead
                          ? 'bg-pink-100/90 border-pink-300'
                          : isBeatDivider
                          ? 'bg-[#FFF5FA] border-pink-200/80 hover:bg-pink-100/70'
                          : 'bg-[#FFFBFD] border-pink-100 hover:bg-pink-50'
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
