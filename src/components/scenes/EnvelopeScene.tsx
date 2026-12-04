import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CinnamorollCloudSvg,
  HelloKittySvg,
  KuromiSvg,
  MyMelodySvg,
  PompompurinStarSvg,
  RibbonBowSvg,
} from '../characters/SanrioCharacters';

interface EnvelopeSceneProps {
  onOpenComplete: () => void;
  onUserInteraction: () => void;
}

type OpenStage = 'idle' | 'wax_fading' | 'flap_opening' | 'letter_rising';

export const EnvelopeScene: React.FC<EnvelopeSceneProps> = ({
  onOpenComplete,
  onUserInteraction,
}) => {
  const [stage, setStage] = useState<OpenStage>('idle');
  const timersRef = useRef<number[]>([]);
  const isLocked = stage !== 'idle';

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleOpenEnvelope = () => {
    if (isLocked) return;
    onUserInteraction();

    setStage('wax_fading');

    const t1 = window.setTimeout(() => {
      setStage('flap_opening');
    }, 360);

    const t2 = window.setTimeout(() => {
      setStage('letter_rising');
    }, 980);

    const t3 = window.setTimeout(() => {
      onOpenComplete();
    }, 1820);

    timersRef.current = [t1, t2, t3];
  };

  const waxHidden = stage !== 'idle';
  const flapOpened = stage === 'flap_opening' || stage === 'letter_rising';
  const letterSlidingOut = stage === 'letter_rising';

  return (
    <motion.section
      key="scene-envelope"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 w-full max-w-5xl mx-auto px-4 pt-6 pb-14 sm:py-10 flex flex-col items-center text-center"
    >
      <div className="space-y-1.5 mb-6 sm:mb-9">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#C84B82] tracking-tight text-balance">
          มีจดหมายถึงเธอด้วยนะ 💌
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5A3B4D]">
          แตะที่ซองจดหมายสีชมพูเพื่อเปิดอ่าน ✨
        </p>
      </div>

      {/* Stage with all 5 Sanrio Characters surrounding the 3D Envelope */}
      <div className="relative w-full max-w-2xl flex flex-col items-center justify-center py-6 sm:py-10">
        {/* Top Row Characters (All 5 visible around envelope) */}
        <div className="hidden sm:block absolute -top-4 left-2 animate-float-slow pointer-events-none">
          <CinnamorollCloudSvg className="w-26 h-22" />
        </div>
        <div
          className="hidden sm:block absolute -top-4 right-2 animate-float-slow pointer-events-none"
          style={{ animationDelay: '0.6s' }}
        >
          <PompompurinStarSvg className="w-22 h-22" />
        </div>
        <div
          className="hidden sm:block absolute -bottom-3 -left-2 animate-float-slow pointer-events-none"
          style={{ animationDelay: '0.9s' }}
        >
          <HelloKittySvg className="w-22 h-22" />
        </div>
        <div
          className="hidden sm:block absolute -bottom-3 -right-2 animate-float-slow pointer-events-none"
          style={{ animationDelay: '1.2s' }}
        >
          <MyMelodySvg className="w-22 h-22" />
        </div>
        <div
          className="hidden sm:block absolute top-1/2 -translate-y-1/2 -right-8 md:-right-12 animate-float-slow pointer-events-none"
          style={{ animationDelay: '0.3s' }}
        >
          <KuromiSvg className="w-20 h-20" />
        </div>

        {/* Mobile Character Strip above Envelope */}
        <div className="flex sm:hidden items-center justify-center gap-1.5 mb-5 pointer-events-none">
          <HelloKittySvg className="w-12 h-12" />
          <MyMelodySvg className="w-12 h-12" />
          <CinnamorollCloudSvg className="w-14 h-12" />
          <KuromiSvg className="w-12 h-12" />
          <PompompurinStarSvg className="w-12 h-12" />
        </div>

        {/* 3D Interactive Pastel Pink Envelope */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleOpenEnvelope}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenEnvelope();
            }
          }}
          aria-disabled={isLocked}
          aria-label="แตะซองจดหมายสีชมพูเพื่อเปิดอ่าน"
          className={`relative w-[290px] sm:w-[360px] h-[200px] sm:h-[240px] perspective-1000 select-none transition-transform duration-300 ${
            isLocked
              ? 'cursor-default'
              : 'cursor-pointer hover:-translate-y-1 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C84B82]'
          }`}
        >
          {/* Envelope Back Layer */}
          <div className="absolute inset-0 rounded-2xl bg-[#FBC7DE] border-2 border-[#EC9EC2] shadow-[0_18px_40px_rgba(200,75,130,0.2)]" />

          {/* Cream Letter Paper Tucked Inside */}
          <motion.div
            initial={false}
            animate={{
              y: letterSlidingOut ? -110 : 12,
              opacity: letterSlidingOut ? 1 : 0.96,
              scale: letterSlidingOut ? 1.02 : 0.98,
            }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-4 right-4 top-3 h-[170px] sm:h-[205px] rounded-xl bg-[#FFFDF7] border border-[#F2D5E3] shadow-sm px-5 py-4 flex flex-col items-start text-left z-10"
          >
            <div className="w-full flex items-center justify-between border-b border-pink-100 pb-2 mb-2.5">
              <span className="font-display text-sm sm:text-base font-bold text-[#C84B82]">
                To: Sanea 🎀
              </span>
              <span className="text-xs text-[#5A3B4D]/70">Sweet 16th</span>
            </div>
            <div className="w-full space-y-2.5">
              <div className="h-2 w-4/5 rounded-full bg-pink-100/80" />
              <div className="h-2 w-full rounded-full bg-pink-100/70" />
              <div className="h-2 w-3/4 rounded-full bg-pink-100/70" />
              <div className="h-2 w-2/3 rounded-full bg-pink-100/60" />
            </div>
          </motion.div>

          {/* Envelope Front Left/Right/Bottom Pocket */}
          <svg
            viewBox="0 0 360 240"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none drop-shadow-xs"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Left Fold */}
            <path
              d="M0 14 Q0 0 14 0 L180 132 L0 226 Z"
              fill="#FFD8E9"
              stroke="#EC9EC2"
              strokeWidth="2"
            />
            {/* Right Fold */}
            <path
              d="M360 14 Q360 0 346 0 L180 132 L360 226 Z"
              fill="#FFD1E5"
              stroke="#EC9EC2"
              strokeWidth="2"
            />
            {/* Bottom Fold */}
            <path
              d="M0 226 Q0 240 14 240 L346 240 Q360 240 360 226 L180 116 Z"
              fill="#FFE4F0"
              stroke="#EC9EC2"
              strokeWidth="2"
            />
          </svg>

          {/* Decorative Ribbon Bow on Envelope Pocket */}
          <div className="absolute left-1/2 -translate-x-1/2 bottom-4 z-25 pointer-events-none">
            <RibbonBowSvg className="w-14 h-9" color="#FF8EC2" />
          </div>

          {/* 3D Perspective Top Flap */}
          <motion.div
            initial={false}
            animate={{
              rotateX: flapOpened ? -180 : 0,
            }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'top center', zIndex: flapOpened ? 5 : 30 }}
            className="absolute top-0 left-0 right-0 h-[132px] sm:h-[155px] preserve-3d pointer-events-none"
          >
            {/* Outer Front of Flap */}
            <div className="absolute inset-0 backface-hidden">
              <svg viewBox="0 0 360 155" className="w-full h-full" preserveAspectRatio="none">
                <path
                  d="M2 14 Q2 2 14 2 L346 2 Q358 2 358 14 L180 146 Z"
                  fill="#FFC4DF"
                  stroke="#E893BA"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            {/* Inner Back of Flap (visible when rotated open) */}
            <div
              className="absolute inset-0 backface-hidden"
              style={{ transform: 'rotateX(180deg)' }}
            >
              <svg viewBox="0 0 360 155" className="w-full h-full" preserveAspectRatio="none">
                <path
                  d="M2 14 Q2 2 14 2 L346 2 Q358 2 358 14 L180 146 Z"
                  fill="#FFEAF4"
                  stroke="#E893BA"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </motion.div>

          {/* Heart Wax Seal */}
          <motion.div
            initial={false}
            animate={{
              opacity: waxHidden ? 0 : 1,
              scale: waxHidden ? 0.72 : 1,
            }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="absolute left-1/2 -translate-x-1/2 top-[96px] sm:top-[114px] z-35 pointer-events-none"
          >
            <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-md" aria-hidden="true">
              <circle cx="32" cy="32" r="25" fill="#E95994" stroke="#B6376C" strokeWidth="2.5" />
              <circle
                cx="32"
                cy="32"
                r="20"
                fill="none"
                stroke="#FFB5D5"
                strokeWidth="1.5"
                strokeDasharray="3 2.5"
              />
              <path
                d="M32 43 C32 43, 19 34, 19 25.5 C19 21.5, 22 18.5, 26 18.5 C28.6 18.5, 30.8 20, 32 22 C33.2 20, 35.4 18.5, 38 18.5 C42 18.5, 45 21.5, 45 25.5 C45 34, 32 43, 32 43 Z"
                fill="#FFF5FA"
              />
            </svg>
          </motion.div>
        </div>
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={handleOpenEnvelope}
          disabled={isLocked}
          className="min-h-[48px] px-7 py-3 rounded-2xl font-display font-semibold text-base sm:text-lg text-white bg-gradient-to-r from-[#FF7FB7] via-[#E65C99] to-[#C84B82] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait shadow-[0_10px_24px_rgba(200,75,130,0.28)] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82]"
        >
          <span>{isLocked ? 'กำลังเปิดซองจดหมาย...' : 'เปิดซองจดหมาย 💌'}</span>
        </button>
      </div>
    </motion.section>
  );
};
