import React from 'react';
import { RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';

interface StickyHeaderProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onReplayMusic: () => void;
  onOpenAudioStudio: () => void;
}

export const StickyHeader: React.FC<StickyHeaderProps> = ({
  isMuted,
  onToggleMute,
  onReplayMusic,
  onOpenAudioStudio,
}) => {
  return (
    <header
      className="sticky top-0 z-40 h-14 max-h-[56px] w-full backdrop-blur-md bg-white/80 border-b border-pink-100/90 shadow-[0_2px_14px_rgba(200,75,130,0.08)]"
    >
      <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2">
        <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#C84B82] whitespace-nowrap shrink-0">
          Sanea's 16th 🎀
        </span>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAudioStudio}
            className="min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 active:scale-[0.98] text-[#C84B82] border border-pink-200/80 transition-all flex items-center gap-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82]"
            aria-label="ตั้งค่าเสียง"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>ตั้งค่าเสียง</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`min-h-[44px] min-w-[44px] px-2 sm:px-3 py-1.5 rounded-xl border transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82] ${
              isMuted
                ? 'bg-slate-50 text-[#5A3B4D]/70 border-slate-200 hover:bg-slate-100'
                : 'bg-white text-[#5A3B4D] border-pink-200/80 hover:bg-pink-50/70'
            }`}
            aria-label={isMuted ? 'เปิดเพลง' : 'ปิดเพลง'}
            title={isMuted ? 'เปิดเพลง' : 'ปิดเพลง'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#C84B82]" /> : <Volume2 className="w-4 h-4 text-[#C84B82]" />}
            <span className="hidden md:inline">{isMuted ? 'ปิดเสียงอยู่' : 'เปิดเพลงอยู่'}</span>
          </button>

          <button
            type="button"
            onClick={onReplayMusic}
            className="min-h-[44px] min-w-[44px] px-2 sm:px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50/70 active:scale-[0.98] text-[#5A3B4D] border border-purple-200/70 transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82]"
            aria-label="เล่นเพลงซ้ำ"
            title="เล่นเพลงซ้ำ"
          >
            <RotateCcw className="w-4 h-4 text-[#9B6AC8]" />
            <span className="hidden md:inline">เล่นซ้ำ</span>
          </button>
        </div>
      </div>
    </header>
  );
};
