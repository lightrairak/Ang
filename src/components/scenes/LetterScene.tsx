import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { FastForward } from 'lucide-react';
import { SANEA_LETTER_BODY, segmentGraphemes } from '../../utils/thaiSegmenter';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  CinnamorollCloudSvg,
  HelloKittySvg,
  KuromiSvg,
  MyMelodySvg,
  PastelFlowerSvg,
  PompompurinStarSvg,
  RibbonBowSvg,
} from '../characters/SanrioCharacters';

interface LetterSceneProps {
  onBackToCake: () => void;
  onBackToEnvelope: () => void;
  onUserInteraction: () => void;
}

export const LetterScene: React.FC<LetterSceneProps> = ({
  onBackToCake,
  onBackToEnvelope,
  onUserInteraction,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const graphemes = useMemo(() => segmentGraphemes(SANEA_LETTER_BODY), []);
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    reducedMotion ? graphemes.length : 0
  );

  const isTypingDone = visibleCount >= graphemes.length;

  useEffect(() => {
    if (reducedMotion) {
      setVisibleCount(graphemes.length);
      return;
    }

    if (visibleCount >= graphemes.length) return;

    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(graphemes.length, prev + 1));
    }, 34);

    return () => window.clearTimeout(timer);
  }, [graphemes.length, reducedMotion, visibleCount]);

  const handleShowAll = () => {
    onUserInteraction();
    setVisibleCount(graphemes.length);
  };

  const renderedText = useMemo(
    () => graphemes.slice(0, visibleCount).join(''),
    [graphemes, visibleCount]
  );

  return (
    <motion.section
      key="scene-letter"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 w-full max-w-4xl mx-auto px-3.5 sm:px-6 pt-6 pb-16 sm:py-9 flex flex-col items-center"
    >
      {/* Cream Ruled Letter Paper */}
      <div className="relative w-full max-w-2xl">
        {/* Pastel Bow perched at top center */}
        <div className="relative z-20 flex justify-center -mb-4 pointer-events-none">
          <RibbonBowSvg className="w-16 h-10 drop-shadow-xs" color="#FF96C6" />
        </div>

        {/* Sanrio Characters decorating paper edges on sm+ */}
        <div className="hidden sm:block absolute -left-14 top-14 z-20 pointer-events-none animate-float-slow">
          <HelloKittySvg className="w-20 h-20 drop-shadow-sm" />
        </div>
        <div
          className="hidden sm:block absolute -right-14 top-16 z-20 pointer-events-none animate-float-slow"
          style={{ animationDelay: '0.7s' }}
        >
          <MyMelodySvg className="w-20 h-20 drop-shadow-sm" />
        </div>
        <div
          className="hidden sm:block absolute -left-14 bottom-16 z-20 pointer-events-none animate-float-slow"
          style={{ animationDelay: '1.1s' }}
        >
          <CinnamorollCloudSvg className="w-22 h-18 drop-shadow-sm" />
        </div>
        <div
          className="hidden sm:block absolute -right-12 bottom-14 z-20 pointer-events-none animate-float-slow"
          style={{ animationDelay: '0.4s' }}
        >
          <PompompurinStarSvg className="w-20 h-20 drop-shadow-sm" />
        </div>

        {/* Paper Sheet */}
        <article
          className="relative letter-ruled-paper rounded-3xl p-4 sm:p-6 shadow-[0_20px_50px_rgba(90,59,77,0.16),0_4px_14px_rgba(200,75,130,0.1)] border border-[#F3D8E6]"
          aria-label="จดหมายอวยพรวันเกิดถึงซาเนีย"
        >
          {/* Dashed Inner Frame */}
          <div className="relative rounded-2xl border-2 border-dashed border-[#EEA8C8] px-4 py-6 sm:px-9 sm:py-8">
            {/* Corner Flowers */}
            <PastelFlowerSvg
              className="w-7 h-7 absolute -top-3.5 -left-3.5 pointer-events-none"
              petalColor="#FFD2E6"
            />
            <PastelFlowerSvg
              className="w-7 h-7 absolute -top-3.5 -right-3.5 pointer-events-none"
              petalColor="#E5D4FF"
            />
            <PastelFlowerSvg
              className="w-7 h-7 absolute -bottom-3.5 -left-3.5 pointer-events-none"
              petalColor="#D4EEFF"
            />
            <PastelFlowerSvg
              className="w-7 h-7 absolute -bottom-3.5 -right-3.5 pointer-events-none"
              petalColor="#FFD2E6"
            />

            {/* Letter Header */}
            <header className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-5 border-b border-pink-200/70">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#C84B82]">
                  To: Sanea 🎀
                </h1>
                <p className="font-display text-sm sm:text-base font-semibold text-[#9B6AC8] mt-0.5">
                  Sweet 16th Birthday
                </p>
              </div>
              <div className="flex items-center gap-1 sm:hidden pointer-events-none">
                <HelloKittySvg className="w-9 h-9" />
                <MyMelodySvg className="w-9 h-9" />
                <KuromiSvg className="w-9 h-9" />
              </div>
            </header>

            {/* Skip Typewriter Button */}
            {!isTypingDone && (
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleShowAll}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#C84B82] border border-pink-200 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82]"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>แสดงข้อความทั้งหมด</span>
                </button>
              </div>
            )}

            {/* Verbatim Birthday Letter Content */}
            <div className="min-h-[210px] font-display text-[17px] sm:text-[19px] leading-[34px] text-[#5A3B4D] whitespace-pre-wrap break-words">
              {renderedText}
              {!isTypingDone && (
                <span
                  aria-hidden="true"
                  className="inline-block w-[2px] h-5 bg-[#C84B82] ml-0.5 align-middle animate-pulse"
                />
              )}
            </div>

            {/* Sign-off Bottom Right */}
            <div className="mt-8 pt-4 flex items-center justify-end gap-2">
              <div className="hidden sm:block pointer-events-none mr-auto opacity-90">
                <KuromiSvg className="w-12 h-12" />
              </div>
              <div className="flex items-center gap-1.5 text-right">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-white drop-shadow-[0_1px_2px_rgba(200,75,130,0.45)]" fill="currentColor" aria-hidden="true">
                  <path d="M12 21s-9-6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z" />
                </svg>
                <span className="font-display text-lg sm:text-xl font-semibold text-[#C84B82]">
                  loveed you 🤍
                </span>
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-white drop-shadow-[0_1px_2px_rgba(200,75,130,0.45)]" fill="currentColor" aria-hidden="true">
                  <path d="M12 21s-9-6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z" />
                </svg>
              </div>
            </div>
          </div>
        </article>
      </div>

      {/* Bottom Action Buttons */}
      <div className="mt-7 w-full max-w-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            onUserInteraction();
            onBackToCake();
          }}
          className="min-h-[48px] px-6 py-3 rounded-2xl font-medium text-sm sm:text-base bg-white text-[#5A3B4D] border-2 border-[#F1B6D0] hover:bg-pink-50 active:scale-[0.98] shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82]"
        >
          <span>กลับไปเป่าเค้กอีกครั้ง 🎂</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onUserInteraction();
            onBackToEnvelope();
          }}
          className="min-h-[48px] px-6 py-3 rounded-2xl font-medium text-sm sm:text-base text-white bg-gradient-to-r from-[#FF7FB7] to-[#C84B82] hover:brightness-105 active:scale-[0.98] shadow-[0_8px_20px_rgba(200,75,130,0.24)] transition-all flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82]"
        >
          <span>ดูซองจดหมายอีกครั้ง 💌</span>
        </button>
      </div>
    </motion.section>
  );
};
