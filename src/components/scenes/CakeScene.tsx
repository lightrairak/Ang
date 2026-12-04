import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Wind, Gift } from 'lucide-react';
import { useMicrophoneBlow } from '../../hooks/useMicrophoneBlow';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  CinnamorollCloudSvg,
  HelloKittySvg,
  KuromiSvg,
  MyMelodySvg,
  PompompurinStarSvg,
  RibbonBowSvg,
} from '../characters/SanrioCharacters';

interface CakeSceneProps {
  isBlownOut: boolean;
  onCandlesBlown: () => void;
  onGoToEnvelope: () => void;
  onUserInteraction: () => void;
}

const TOP_TIER_CANDLES = [0, 1, 2, 3, 4, 5]; // 6 candles on top tier
const BOTTOM_TIER_CANDLES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]; // 10 candles on bottom front (total = 16)

const CANDLE_COLORS = [
  { body: '#FF9EC7', stripe: '#FFF5F9' },
  { body: '#C6B7FF', stripe: '#F7F4FF' },
  { body: '#9FE2FF', stripe: '#F2FAFF' },
  { body: '#FFD97D', stripe: '#FFFDF2' },
];

const CELEBRATION_BURST = [
  { id: 'b1', x: -135, y: -95, kind: 'heart', color: '#FF7EB6' },
  { id: 'b2', x: -95, y: -135, kind: 'star', color: '#FFD452' },
  { id: 'b3', x: -42, y: -155, kind: 'heart', color: '#C6A4FF' },
  { id: 'b4', x: 18, y: -162, kind: 'star', color: '#FF9EC7' },
  { id: 'b5', x: 78, y: -140, kind: 'heart', color: '#90D4FF' },
  { id: 'b6', x: 132, y: -102, kind: 'star', color: '#FFD452' },
  { id: 'b7', x: -155, y: -35, kind: 'star', color: '#FFB8D9' },
  { id: 'b8', x: 154, y: -40, kind: 'heart', color: '#FF7EB6' },
  { id: 'b9', x: -115, y: 20, kind: 'heart', color: '#FFD452' },
  { id: 'b10', x: 118, y: 22, kind: 'star', color: '#C6A4FF' },
];

interface CandleItemProps {
  index: number;
  lit: boolean;
  windStrength: number;
  reducedMotion: boolean;
}

const CandleItem: React.FC<CandleItemProps> = ({ index, lit, windStrength, reducedMotion }) => {
  const palette = CANDLE_COLORS[index % CANDLE_COLORS.length];
  // Lean flame proportionally with wind strength, alternating slight angle variation
  const leanDeg = Math.min(42, windStrength * 0.42) * (index % 2 === 0 ? 1 : 0.88);
  const flameScale = Math.max(0.55, 1 - windStrength * 0.0042);

  return (
    <div className="relative flex flex-col items-center select-none" style={{ width: 14 }}>
      {/* Flame or Smoke */}
      <div className="relative h-7 w-5 flex items-end justify-center">
        {lit ? (
          <div
            className="relative flex items-center justify-center transition-transform duration-100"
            style={{
              transform: `rotate(${leanDeg}deg) scale(${flameScale})`,
              transformOrigin: 'bottom center',
            }}
          >
            {/* Warm Glow */}
            <div
              className="absolute -inset-2 rounded-full blur-sm opacity-75 pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(255,212,92,0.85) 0%, transparent 70%)' }}
            />
            <svg
              viewBox="0 0 18 28"
              className={`w-3.5 h-5 ${reducedMotion ? '' : 'animate-flame'}`}
              style={{ animationDelay: `${(index % 5) * 0.11}s` }}
              aria-hidden="true"
            >
              <path
                d="M9 1 C14 9, 16 15, 15 20 C14.5 24.5, 12 27, 9 27 C6 27, 3.5 24.5, 3 20 C2 15, 4 9, 9 1 Z"
                fill="#FF9F38"
              />
              <path
                d="M9 8 C12 13, 12.8 17, 12.2 21 C11.8 23.6, 10.5 25, 9 25 C7.5 25, 6.2 23.6, 5.8 21 C5.2 17, 6 13, 9 8 Z"
                fill="#FFE97D"
              />
            </svg>
          </div>
        ) : (
          <div className="relative flex items-end justify-center">
            <div
              className="w-2.5 h-2.5 rounded-full bg-slate-300/75 blur-[1px] animate-smoke"
              style={{ animationDelay: `${(index % 4) * 0.08}s` }}
            />
            <div
              className="w-2 h-2 rounded-full bg-slate-400/50 blur-[1px] animate-smoke absolute"
              style={{ animationDelay: `${0.25 + (index % 3) * 0.1}s` }}
            />
          </div>
        )}
      </div>

      {/* Wick */}
      <div className="w-[2px] h-1.5 bg-[#5A3B4D] rounded-full -mb-[1px]" />

      {/* Wax Body */}
      <div
        className="w-2.5 sm:w-3 h-7 sm:h-8 rounded-t-sm rounded-b-[3px] border border-[#5A3B4D]/35 shadow-xs overflow-hidden"
        style={{
          background: `repeating-linear-gradient(
            -35deg,
            ${palette.body},
            ${palette.body} 4px,
            ${palette.stripe} 4px,
            ${palette.stripe} 7px
          )`,
        }}
      />
    </div>
  );
};

export const CakeScene: React.FC<CakeSceneProps> = ({
  isBlownOut,
  onCandlesBlown,
  onGoToEnvelope,
  onUserInteraction,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const [showBurst, setShowBurst] = useState(false);

  const handleExtinguish = useCallback(() => {
    if (isBlownOut) return;
    onUserInteraction();
    setShowBurst(true);
    onCandlesBlown();
  }, [isBlownOut, onCandlesBlown, onUserInteraction]);

  const {
    isListening,
    isSupported: micSupported,
    windStrength,
    errorMessage: micError,
    startListening,
    stopListening,
  } = useMicrophoneBlow({
    onExtinguish: handleExtinguish,
    disabled: isBlownOut,
  });

  useEffect(() => {
    if (!isBlownOut) {
      setShowBurst(false);
    }
  }, [isBlownOut]);

  const handleMicToggle = () => {
    onUserInteraction();
    if (isListening) {
      stopListening();
    } else {
      void startListening();
    }
  };

  const handleTapBlow = () => {
    if (isBlownOut) return;
    stopListening();
    handleExtinguish();
  };

  return (
    <motion.section
      key="scene-cake"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 w-full max-w-5xl mx-auto px-4 pt-5 pb-12 sm:py-8 flex flex-col items-center text-center"
    >
      {/* Title & Subtitle */}
      <div className="space-y-1.5 mb-5 sm:mb-7">
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#C84B82] tracking-tight text-balance drop-shadow-[0_2px_10px_rgba(255,255,255,0.9)]">
          Happy Birthday Sanea! 🎂
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5A3B4D]">
          วันนี้เป็นวันพิเศษของเธอนะ
        </p>
      </div>

      {/* Stage with Sanrio Characters + 2-Tier Cake */}
      <div className="relative w-full max-w-3xl flex flex-col items-center justify-center py-2 sm:py-4">
        {/* Decorative Characters on Desktop/Tablet */}
        <div className="hidden md:block absolute -left-2 lg:left-2 top-8 animate-float-slow pointer-events-none">
          <CinnamorollCloudSvg className="w-28 h-24 drop-shadow-sm" />
        </div>
        <div
          className="hidden md:block absolute -right-2 lg:right-2 top-6 animate-float-slow pointer-events-none"
          style={{ animationDelay: '0.9s' }}
        >
          <PompompurinStarSvg className="w-24 h-24 drop-shadow-sm" />
        </div>
        <div
          className="hidden md:block absolute left-4 lg:left-10 bottom-10 animate-float-slow pointer-events-none"
          style={{ animationDelay: '0.5s' }}
        >
          <MyMelodySvg className="w-22 h-22 drop-shadow-sm" />
        </div>
        <div
          className="hidden md:block absolute right-4 lg:right-10 bottom-10 animate-float-slow pointer-events-none"
          style={{ animationDelay: '1.2s' }}
        >
          <HelloKittySvg className="w-22 h-22 drop-shadow-sm" />
        </div>

        {/* Interactive Cake Container */}
        <div
          role={isBlownOut ? undefined : 'button'}
          tabIndex={isBlownOut ? undefined : 0}
          onClick={isBlownOut ? undefined : handleTapBlow}
          onKeyDown={(e) => {
            if (!isBlownOut && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              handleTapBlow();
            }
          }}
          aria-label={
            isBlownOut
              ? 'เค้กวันเกิดอายุ 16 ปีของซาเนีย เทียนดับแล้ว'
              : 'เค้กวันเกิดอายุ 16 ปี แตะที่เค้กเพื่อเป่าเทียน'
          }
          className={`relative flex flex-col items-center pt-4 pb-3 px-4 rounded-3xl transition-transform ${
            isBlownOut
              ? 'cursor-default'
              : 'cursor-pointer hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C84B82]'
          }`}
        >
          {/* Celebration Heart & Star Burst */}
          <AnimatePresence>
            {showBurst && !reducedMotion && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-30">
                {CELEBRATION_BURST.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 1, scale: 0.3, x: 0, y: 0 }}
                    animate={{
                      opacity: [1, 1, 0],
                      scale: [0.4, 1.25, 0.85],
                      x: item.x,
                      y: item.y,
                      rotate: item.kind === 'star' ? 140 : -20,
                    }}
                    transition={{ duration: 1.45, ease: 'easeOut' }}
                    className="absolute"
                  >
                    {item.kind === 'heart' ? (
                      <svg viewBox="0 0 24 24" className="w-6 h-6" fill={item.color}>
                        <path d="M12 21s-9-6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="w-6 h-6" fill={item.color}>
                        <path d="M12 1l2.9 7.2L22 9.3l-5.3 5 1.4 7.7L12 18.4 5.9 22l1.4-7.7L2 9.3l7.1-1.1z" />
                      </svg>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Top Tier 6 Candles */}
          <div className="relative z-20 flex items-end justify-center gap-2.5 sm:gap-3 -mb-1.5">
            {TOP_TIER_CANDLES.map((candleIdx) => (
              <CandleItem
                key={candleIdx}
                index={candleIdx}
                lit={!isBlownOut}
                windStrength={windStrength}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>

          {/* Cake Top Tier */}
          <div className="relative z-10 w-44 sm:w-56 h-20 sm:h-24 rounded-t-3xl rounded-b-xl bg-gradient-to-b from-[#FFE6F1] to-[#FFC2DE] border-2 border-[#E59ABB] shadow-sm flex flex-col items-center justify-end pb-2 overflow-visible">
            {/* Lavender Glaze Drip */}
            <svg
              viewBox="0 0 220 40"
              className="absolute -top-0.5 left-0 w-full h-9 pointer-events-none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 0 H220 V16 C210 16, 208 29, 198 29 C188 29, 187 14, 175 14 C163 14, 161 34, 150 34 C138 34, 137 15, 124 15 C112 15, 110 28, 99 28 C87 28, 86 14, 73 14 C60 14, 59 33, 47 33 C35 33, 34 15, 22 15 C12 15, 10 26, 0 24 Z"
                fill="#DFCCFF"
                stroke="#C4A6F5"
                strokeWidth="1.5"
              />
            </svg>

            {/* Top Bow Decoration */}
            <div className="relative z-10 -mb-1">
              <RibbonBowSvg className="w-11 h-7" color="#FF88BD" />
            </div>
          </div>

          {/* Bottom Tier Front 10 Candles */}
          <div className="relative z-20 flex items-end justify-center gap-1.5 sm:gap-2.5 -mt-5 -mb-2">
            {BOTTOM_TIER_CANDLES.map((candleIdx) => (
              <CandleItem
                key={candleIdx}
                index={candleIdx}
                lit={!isBlownOut}
                windStrength={windStrength}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>

          {/* Cake Bottom Tier */}
          <div className="relative z-10 w-68 sm:w-84 h-26 sm:h-30 rounded-t-3xl rounded-b-2xl bg-gradient-to-b from-[#FFF6EB] via-[#FFEBD8] to-[#FFD8E8] border-2 border-[#E7A6C2] shadow-[0_12px_28px_rgba(200,75,130,0.16)] flex items-center justify-center">
            {/* Lavender Glaze Drip on Bottom Tier */}
            <svg
              viewBox="0 0 320 42"
              className="absolute -top-0.5 left-0 w-full h-9 pointer-events-none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 0 H320 V15 C307 15, 304 31, 292 31 C279 31, 277 14, 264 14 C251 14, 249 34, 236 34 C223 34, 222 15, 208 15 C195 15, 193 29, 180 29 C167 29, 165 14, 152 14 C139 14, 137 33, 124 33 C111 33, 109 15, 96 15 C83 15, 81 28, 68 28 C55 28, 53 14, 40 14 C27 14, 25 30, 12 30 C5 30, 2 22, 0 20 Z"
                fill="#E7D8FF"
                stroke="#CBB2F7"
                strokeWidth="1.5"
              />
            </svg>

            {/* Center Heart Plaque with Number 16 */}
            <div className="relative z-10 mt-3 flex items-center justify-center">
              <svg viewBox="0 0 90 80" className="w-18 h-16 drop-shadow-sm" aria-hidden="true">
                <path
                  d="M45 73 C45 73, 7 49, 7 25 C7 13, 17 5, 28 5 C36 5, 42 10, 45 16 C48 10, 54 5, 62 5 C73 5, 83 13, 83 25 C83 49, 45 73, 45 73 Z"
                  fill="#FF86BA"
                  stroke="#C84B82"
                  strokeWidth="3"
                />
                <path
                  d="M45 67 C45 67, 13 46, 13 25 C13 16, 20 10, 28 10 C35 10, 41 15, 45 21 C49 15, 55 10, 62 10 C70 10, 77 16, 77 25 C77 46, 45 67, 45 67 Z"
                  fill="none"
                  stroke="#FFF5F9"
                  strokeWidth="1.6"
                  strokeDasharray="3 3"
                />
              </svg>
              <span className="absolute font-display text-2xl font-bold text-white tracking-tight -mt-1 drop-shadow-xs">
                16
              </span>
            </div>

            {/* Side Ribbon Bows */}
            <div className="absolute left-3 sm:left-5 bottom-3">
              <RibbonBowSvg className="w-9 h-6" color="#C9B4FF" />
            </div>
            <div className="absolute right-3 sm:right-5 bottom-3">
              <RibbonBowSvg className="w-9 h-6" color="#C9B4FF" />
            </div>
          </div>

          {/* Scalloped Cake Stand Plate */}
          <div className="w-80 sm:w-96 h-5 rounded-full bg-gradient-to-b from-white to-[#FCE4EE] border-2 border-[#EBB5CC] shadow-[0_8px_20px_rgba(90,59,77,0.12)] -mt-1" />
          <div className="w-24 sm:w-28 h-4 bg-gradient-to-b from-[#FCE4EE] to-[#F6CEE0] border-x-2 border-b-2 border-[#EBB5CC] rounded-b-xl" />
        </div>

        {/* Mobile Cute Character Strip */}
        <div className="flex md:hidden items-center justify-center gap-2 mt-1 mb-2 pointer-events-none">
          <HelloKittySvg className="w-12 h-12" />
          <MyMelodySvg className="w-12 h-12" />
          <CinnamorollCloudSvg className="w-14 h-12" />
          <PompompurinStarSvg className="w-12 h-12" />
          <KuromiSvg className="w-12 h-12" />
        </div>
      </div>

      {/* Caption & Interactive Controls */}
      {!isBlownOut ? (
        <div className="w-full max-w-md mx-auto space-y-4 mt-2">
          <p className="font-display text-base sm:text-lg text-[#5A3B4D]">
            หลับตาแล้วอธิษฐาน ก่อนเป่าเทียนนะ 🎀
          </p>

          {/* Wind Strength Meter when mic is active */}
          {isListening && (
            <div className="bg-white/85 backdrop-blur-sm border border-pink-200 rounded-2xl p-3.5 shadow-sm text-left space-y-2">
              <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-[#5A3B4D]">
                <span className="flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-[#C84B82]" />
                  <span>เป่าลมใกล้ไมโครโฟนได้เลยนะ...</span>
                </span>
                <span className="tabular-nums font-bold text-[#C84B82]">{windStrength}%</span>
              </div>
              <div className="w-full h-3 bg-pink-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF9EC7] via-[#F472B6] to-[#C84B82] transition-[width] duration-75"
                  style={{ width: `${windStrength}%` }}
                />
              </div>
            </div>
          )}

          {/* Friendly Fallback Error Notice */}
          {micError && (
            <div
              role="status"
              className="bg-amber-50/95 border border-amber-200 text-[#5A3B4D] text-xs sm:text-sm rounded-2xl px-4 py-3 leading-relaxed"
            >
              {micError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleMicToggle}
              disabled={!micSupported && !isListening}
              className={`min-h-[48px] px-5 py-3 rounded-2xl font-medium text-sm sm:text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82] ${
                isListening
                  ? 'bg-[#5A3B4D] text-white shadow-md hover:bg-[#492F3E]'
                  : 'bg-white text-[#C84B82] border-2 border-[#F5A8CA] hover:bg-pink-50 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4 shrink-0" />
                  <span>ปิดไมโครโฟน</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 shrink-0" />
                  <span>เปิดไมค์เป่าเทียน 🎤</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleTapBlow}
              className="min-h-[48px] px-6 py-3 rounded-2xl font-medium text-sm sm:text-base text-white bg-gradient-to-r from-[#E6659D] to-[#C84B82] hover:brightness-105 active:scale-[0.98] shadow-[0_6px_18px_rgba(200,75,130,0.28)] transition-all flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82]"
            >
              <span>แตะเพื่อเป่าเทียน 🌬️</span>
            </button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="mt-4 space-y-5 max-w-md mx-auto"
        >
          <p className="font-display text-xl sm:text-2xl font-semibold text-[#C84B82] leading-relaxed">
            16 ปีแล้วนะ ซาเนีย โตขึ้นแล้วนะ 🤍
          </p>
          <button
            type="button"
            onClick={() => {
              onUserInteraction();
              onGoToEnvelope();
            }}
            className="min-h-[48px] px-8 py-3.5 rounded-2xl font-display font-semibold text-base sm:text-lg text-white bg-gradient-to-r from-[#FF7FB7] via-[#E65C99] to-[#C84B82] hover:brightness-105 active:scale-[0.98] shadow-[0_10px_24px_rgba(200,75,130,0.3)] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B82]"
          >
            <Gift className="w-5 h-5 shrink-0" />
            <span>เปิดของขวัญกัน 🎁</span>
          </button>
        </motion.div>
      )}
    </motion.section>
  );
};
