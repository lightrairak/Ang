import React from 'react';
import { PastelFlowerSvg } from '../characters/SanrioCharacters';

interface PastelSkyBackgroundProps {
  celebrating: boolean;
}

const CLOUDS = [
  { id: 'c1', top: '9%', left: '4%', width: 'w-28 sm:w-36', duration: '11s', opacity: 'opacity-75' },
  { id: 'c2', top: '16%', right: '5%', width: 'w-32 sm:w-44', duration: '13s', opacity: 'opacity-70' },
  { id: 'c3', bottom: '12%', left: '7%', width: 'w-28 sm:w-40', duration: '12s', opacity: 'opacity-65' },
  { id: 'c4', bottom: '9%', right: '8%', width: 'w-24 sm:w-36', duration: '10s', opacity: 'opacity-75' },
];

const STARS = [
  { id: 's1', top: '12%', left: '22%', size: 'w-4 h-4', delay: '0s' },
  { id: 's2', top: '24%', left: '84%', size: 'w-5 h-5', delay: '0.6s' },
  { id: 's3', top: '42%', left: '6%', size: 'w-4 h-4', delay: '1.1s' },
  { id: 's4', top: '58%', right: '7%', size: 'w-5 h-5', delay: '0.4s' },
  { id: 's5', top: '76%', left: '16%', size: 'w-4 h-4', delay: '1.6s' },
  { id: 's6', top: '82%', right: '20%', size: 'w-4 h-4', delay: '0.9s' },
  { id: 's7', top: '31%', left: '14%', size: 'w-3.5 h-3.5', delay: '1.9s' },
  { id: 's8', top: '68%', left: '88%', size: 'w-3.5 h-3.5', delay: '1.3s' },
];

export const PastelSkyBackground: React.FC<PastelSkyBackgroundProps> = ({ celebrating }) => {
  const speedMultiplier = celebrating ? 0.65 : 1;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* Soft Pastel Ambient Blobs */}
      <div
        className="absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-55"
        style={{ background: 'radial-gradient(circle, #FFD6EA 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/4 -right-24 w-96 h-96 rounded-full blur-3xl opacity-50"
        style={{ background: 'radial-gradient(circle, #E2D6FF 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full blur-3xl opacity-55"
        style={{ background: 'radial-gradient(circle, #D4EEFF 0%, transparent 70%)' }}
      />

      {/* Drifting White Clouds */}
      {CLOUDS.map((cloud) => (
        <div
          key={cloud.id}
          className={`absolute ${cloud.width} ${cloud.opacity} animate-drift-cloud`}
          style={{
            top: cloud.top,
            bottom: cloud.bottom,
            left: cloud.left,
            right: cloud.right,
            ['--cloud-duration' as string]: `${parseFloat(cloud.duration) * speedMultiplier}s`,
          }}
        >
          <svg viewBox="0 0 140 70" className="w-full h-auto" fill="none">
            <path
              d="M25 58 C12 58, 7 45, 16 37 C17 24, 31 18, 43 26 C52 12, 76 11, 87 24 C99 16, 118 22, 119 37 C131 38, 134 52, 123 58 Z"
              fill="#FFFFFF"
              fillOpacity="0.88"
            />
          </svg>
        </div>
      ))}

      {/* Twinkling Pastel Stars */}
      {STARS.map((star) => (
        <div
          key={star.id}
          className={`absolute ${star.size} animate-twinkle`}
          style={{
            top: star.top,
            left: star.left,
            right: star.right,
            animationDelay: star.delay,
            ['--twinkle-duration' as string]: `${3.0 * speedMultiplier}s`,
          }}
        >
          <svg viewBox="0 0 24 24" className="w-full h-full" fill="#FFD966">
            <path d="M12 1 L14.8 8.7 L23 12 L14.8 15.3 L12 23 L9.2 15.3 L1 12 L9.2 8.7 Z" />
          </svg>
        </div>
      ))}

      {/* Floating Hearts & Pastel Flowers */}
      <div
        className="absolute top-[22%] left-[9%] animate-float-slow opacity-70"
        style={{ ['--float-duration' as string]: `${5.4 * speedMultiplier}s` }}
      >
        <svg viewBox="0 0 32 32" className="w-6 h-6" fill="#FFB3D1">
          <path d="M16 28 C16 28, 3 19, 3 10.5 C3 6.5, 6.5 3.5, 10.5 3.5 C13 3.5, 15 5, 16 7 C17 5, 19 3.5, 21.5 3.5 C25.5 3.5, 29 6.5, 29 10.5 C29 19, 16 28, 16 28 Z" />
        </svg>
      </div>

      <div
        className="absolute top-[36%] right-[11%] animate-float-slow opacity-75"
        style={{
          animationDelay: '0.8s',
          ['--float-duration' as string]: `${6.2 * speedMultiplier}s`,
        }}
      >
        <PastelFlowerSvg className="w-7 h-7" petalColor="#E5D4FF" />
      </div>

      <div
        className="absolute bottom-[25%] left-[12%] animate-float-slow opacity-70"
        style={{
          animationDelay: '1.4s',
          ['--float-duration' as string]: `${5.8 * speedMultiplier}s`,
        }}
      >
        <PastelFlowerSvg className="w-6 h-6" petalColor="#FFC8E2" />
      </div>

      <div
        className="absolute bottom-[28%] right-[13%] animate-float-slow opacity-75"
        style={{
          animationDelay: '0.4s',
          ['--float-duration' as string]: `${5.0 * speedMultiplier}s`,
        }}
      >
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="#C9B8FF">
          <path d="M16 28 C16 28, 3 19, 3 10.5 C3 6.5, 6.5 3.5, 10.5 3.5 C13 3.5, 15 5, 16 7 C17 5, 19 3.5, 21.5 3.5 C25.5 3.5, 29 6.5, 29 10.5 C29 19, 16 28, 16 28 Z" />
        </svg>
      </div>
    </div>
  );
};
