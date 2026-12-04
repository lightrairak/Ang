import React from 'react';

interface SvgProps {
  className?: string;
}

export const HelloKittySvg: React.FC<SvgProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
    {/* Body */}
    <path
      d="M40 85 C38 104, 82 104, 80 85 Z"
      fill="#FFB7D5"
      stroke="#5A3B4D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <path d="M51 82 Q60 90 69 82" fill="#FFFDF9" stroke="#5A3B4D" strokeWidth="2.2" />
    {/* Paws */}
    <ellipse cx="38" cy="87" rx="7" ry="5.5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.5" />
    <ellipse cx="82" cy="87" rx="7" ry="5.5" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.5" />
    {/* Head & Ears */}
    <path
      d="M27 52 C24 33, 28 21, 35 20 C40 19, 45 26, 48 31 C56 29, 64 29, 72 31 C75 26, 80 19, 85 20 C92 21, 96 33, 93 52 C96 72, 82 83, 60 83 C38 83, 24 72, 27 52 Z"
      fill="#FFFFFF"
      stroke="#5A3B4D"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Cheeks */}
    <ellipse cx="39" cy="64" rx="5.5" ry="3.2" fill="#FFD1E4" />
    <ellipse cx="81" cy="64" rx="5.5" ry="3.2" fill="#FFD1E4" />
    {/* Eyes */}
    <ellipse cx="44" cy="56" rx="3.2" ry="4.4" fill="#4A2F3D" />
    <ellipse cx="76" cy="56" rx="3.2" ry="4.4" fill="#4A2F3D" />
    <circle cx="43" cy="54.2" r="1.1" fill="#FFFFFF" />
    <circle cx="75" cy="54.2" r="1.1" fill="#FFFFFF" />
    {/* Nose */}
    <ellipse cx="60" cy="61" rx="4.2" ry="2.8" fill="#FFD35C" stroke="#5A3B4D" strokeWidth="1.8" />
    {/* Whiskers */}
    <path d="M16 51 L29 53 M15 58 L28 58 M17 66 L29 63" stroke="#5A3B4D" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M104 51 L91 53 M105 58 L92 58 M103 66 L91 63" stroke="#5A3B4D" strokeWidth="2.2" strokeLinecap="round" />
    {/* Signature Ribbon Bow */}
    <g transform="translate(80, 29) rotate(18)">
      <path
        d="M-2 0 C-10 -9, -18 -5, -16 3 C-14 10, -5 7, -2 2 Z"
        fill="#FF6FA8"
        stroke="#5A3B4D"
        strokeWidth="2.2"
      />
      <path
        d="M2 0 C10 -9, 18 -5, 16 3 C14 10, 5 7, 2 2 Z"
        fill="#FF6FA8"
        stroke="#5A3B4D"
        strokeWidth="2.2"
      />
      <circle cx="0" cy="1" r="4.5" fill="#FF92BF" stroke="#5A3B4D" strokeWidth="2.2" />
    </g>
  </svg>
);

export const MyMelodySvg: React.FC<SvgProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
    {/* Bunny Ears in Pink Hood */}
    <path
      d="M44 40 C37 16, 46 8, 53 12 C58 15, 57 31, 55 39 Z"
      fill="#FFA8CB"
      stroke="#5A3B4D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <path
      d="M66 39 C67 24, 77 12, 86 16 C92 19, 86 35, 76 42 Z"
      fill="#FFA8CB"
      stroke="#5A3B4D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    {/* Body */}
    <path
      d="M42 87 C40 105, 80 105, 78 87 Z"
      fill="#FFD6E8"
      stroke="#5A3B4D"
      strokeWidth="2.5"
    />
    {/* Hood */}
    <path
      d="M27 64 C25 43, 41 34, 60 34 C79 34, 95 43, 93 64 C93 80, 79 88, 60 88 C41 88, 27 80, 27 64 Z"
      fill="#FFA8CB"
      stroke="#5A3B4D"
      strokeWidth="2.8"
    />
    {/* Cream Face */}
    <ellipse cx="60" cy="65" rx="23" ry="18" fill="#FFFDF8" stroke="#5A3B4D" strokeWidth="2.3" />
    {/* Cheeks */}
    <ellipse cx="44" cy="69" rx="4.5" ry="2.7" fill="#FFC4DC" />
    <ellipse cx="76" cy="69" rx="4.5" ry="2.7" fill="#FFC4DC" />
    {/* Eyes */}
    <ellipse cx="49" cy="63" rx="2.7" ry="3.8" fill="#4A2F3D" />
    <ellipse cx="71" cy="63" rx="2.7" ry="3.8" fill="#4A2F3D" />
    <circle cx="48.2" cy="61.5" r="0.9" fill="#FFFFFF" />
    <circle cx="70.2" cy="61.5" r="0.9" fill="#FFFFFF" />
    {/* Nose & Smile */}
    <ellipse cx="60" cy="66.5" rx="2.8" ry="2" fill="#FFD15C" stroke="#5A3B4D" strokeWidth="1.5" />
    <path d="M56 71 Q60 74.5 64 71" stroke="#5A3B4D" strokeWidth="2" strokeLinecap="round" />
    {/* Flower on Hood */}
    <g transform="translate(80, 44)">
      <circle cx="0" cy="-5" r="3.8" fill="#FFF8E7" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="5" cy="-1" r="3.8" fill="#FFF8E7" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="3" cy="4.5" r="3.8" fill="#FFF8E7" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="-3" cy="4.5" r="3.8" fill="#FFF8E7" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="-5" cy="-1" r="3.8" fill="#FFF8E7" stroke="#5A3B4D" strokeWidth="1.6" />
      <circle cx="0" cy="0" r="3.2" fill="#FFD35C" stroke="#5A3B4D" strokeWidth="1.5" />
    </g>
    {/* Paws */}
    <circle cx="41" cy="89" r="5" fill="#FFFDF8" stroke="#5A3B4D" strokeWidth="2.3" />
    <circle cx="79" cy="89" r="5" fill="#FFFDF8" stroke="#5A3B4D" strokeWidth="2.3" />
  </svg>
);

export const KuromiSvg: React.FC<SvgProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
    {/* Jester Ears */}
    <path
      d="M36 45 L22 16 L51 35 Z"
      fill="#4D3B52"
      stroke="#38283D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <path
      d="M84 45 L98 16 L69 35 Z"
      fill="#4D3B52"
      stroke="#38283D"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    <circle cx="21" cy="15" r="5.5" fill="#FFA4CC" stroke="#38283D" strokeWidth="2.2" />
    <circle cx="99" cy="15" r="5.5" fill="#FFA4CC" stroke="#38283D" strokeWidth="2.2" />

    {/* Scalloped Collar */}
    <path
      d="M40 84 Q50 93 60 85 Q70 93 80 84 L83 96 C70 103, 50 103, 37 96 Z"
      fill="#D9C7FF"
      stroke="#38283D"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Dark Plum Hood */}
    <path
      d="M27 60 C27 38, 43 32, 60 32 C77 32, 93 38, 93 60 C93 78, 79 86, 60 86 C41 86, 27 78, 27 60 Z"
      fill="#4D3B52"
      stroke="#38283D"
      strokeWidth="2.8"
    />
    {/* Face */}
    <path
      d="M37 64 C37 51, 47 48, 60 48 C73 48, 83 51, 83 64 C83 76, 73 82, 60 82 C47 82, 37 76, 37 64 Z"
      fill="#FFFFFF"
      stroke="#38283D"
      strokeWidth="2.2"
    />
    {/* Pink Skull/Heart Emblem on Hood */}
    <circle cx="60" cy="40" r="5.5" fill="#FF89BD" stroke="#38283D" strokeWidth="1.8" />
    <circle cx="58.2" cy="39.5" r="1" fill="#38283D" />
    <circle cx="61.8" cy="39.5" r="1" fill="#38283D" />
    {/* Cheeks */}
    <ellipse cx="44" cy="69" rx="4.2" ry="2.4" fill="#FFD1E6" />
    <ellipse cx="76" cy="69" rx="4.2" ry="2.4" fill="#FFD1E6" />
    {/* Mischievous Cute Eyes */}
    <ellipse cx="48.5" cy="62" rx="3" ry="3.9" fill="#38283D" />
    <ellipse cx="71.5" cy="62" rx="3" ry="3.9" fill="#38283D" />
    <path d="M44 57 L48 59 M76 57 L72 59" stroke="#38283D" strokeWidth="2" strokeLinecap="round" />
    {/* Pink Nose & Smile */}
    <ellipse cx="60" cy="66" rx="2.7" ry="1.9" fill="#FF89BD" />
    <path d="M55 71 Q60 75 65 71" stroke="#38283D" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const CinnamorollCloudSvg: React.FC<SvgProps> = ({ className = 'w-24 h-20' }) => (
  <svg viewBox="0 0 140 110" className={className} fill="none" aria-hidden="true">
    {/* Fluffy Cloud Underneath */}
    <path
      d="M25 89 C14 89, 10 77, 19 70 C18 59, 31 53, 41 60 C48 50, 67 49, 76 58 C86 50, 103 54, 106 66 C118 66, 124 78, 115 88 C111 92, 34 92, 25 89 Z"
      fill="#FFFFFF"
      stroke="#B4D7F5"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Floppy Ears */}
    <path
      d="M44 45 C24 44, 14 55, 19 63 C24 70, 41 63, 46 53 Z"
      fill="#FFFFFF"
      stroke="#5A3B4D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M96 45 C116 44, 126 55, 121 63 C116 70, 99 63, 94 53 Z"
      fill="#FFFFFF"
      stroke="#5A3B4D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Body resting on cloud */}
    <ellipse cx="70" cy="67" rx="18" ry="12" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.4" />
    {/* Head */}
    <ellipse cx="70" cy="46" rx="26" ry="19" fill="#FFFFFF" stroke="#5A3B4D" strokeWidth="2.6" />
    {/* Rosy Cheeks */}
    <ellipse cx="52" cy="51" rx="5.2" ry="3.2" fill="#FFC5DD" />
    <ellipse cx="88" cy="51" rx="5.2" ry="3.2" fill="#FFC5DD" />
    {/* Sky Blue Eyes */}
    <ellipse cx="57" cy="45" rx="3.2" ry="4.2" fill="#63B3ED" />
    <ellipse cx="83" cy="45" rx="3.2" ry="4.2" fill="#63B3ED" />
    <circle cx="56" cy="43.5" r="1.1" fill="#FFFFFF" />
    <circle cx="82" cy="43.5" r="1.1" fill="#FFFFFF" />
    {/* Cute w-mouth */}
    <path
      d="M65 50 Q67.5 53 70 50 Q72.5 53 75 50"
      stroke="#5A3B4D"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PompompurinStarSvg: React.FC<SvgProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
    {/* Floppy Ears */}
    <path
      d="M32 42 C21 48, 20 66, 28 69 C35 71, 38 58, 37 46 Z"
      fill="#FCE79C"
      stroke="#5A3B4D"
      strokeWidth="2.5"
    />
    <path
      d="M88 42 C99 48, 100 66, 92 69 C85 71, 82 58, 83 46 Z"
      fill="#FCE79C"
      stroke="#5A3B4D"
      strokeWidth="2.5"
    />
    {/* Chubby Body */}
    <path
      d="M38 72 C34 97, 86 97, 82 72 Z"
      fill="#FCE79C"
      stroke="#5A3B4D"
      strokeWidth="2.5"
    />
    {/* Head */}
    <ellipse cx="60" cy="55" rx="28" ry="23" fill="#FCE79C" stroke="#5A3B4D" strokeWidth="2.7" />
    {/* Brown Beret */}
    <ellipse cx="60" cy="34" rx="18" ry="8" fill="#8B5E4B" stroke="#5A3B4D" strokeWidth="2.4" />
    <path d="M60 26 L60 22" stroke="#5A3B4D" strokeWidth="2.6" strokeLinecap="round" />
    {/* Eyes & Cheeks */}
    <circle cx="48" cy="53" r="3" fill="#4A2F3D" />
    <circle cx="72" cy="53" r="3" fill="#4A2F3D" />
    <ellipse cx="42" cy="59" rx="4.2" ry="2.5" fill="#FFBFD5" />
    <ellipse cx="78" cy="59" rx="4.2" ry="2.5" fill="#FFBFD5" />
    {/* Nose & Smile */}
    <circle cx="60" cy="56" r="2.2" fill="#5A3B4D" />
    <path
      d="M55 60 Q57.5 63 60 60 Q62.5 63 65 60"
      stroke="#5A3B4D"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Holding Pastel Star */}
    <path
      d="M60 69 L64 77 L73 78 L66.5 84 L68 93 L60 88.5 L52 93 L53.5 84 L47 78 L56 77 Z"
      fill="#FFE875"
      stroke="#D99B26"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Paws holding star */}
    <circle cx="47" cy="82" r="5" fill="#FCE79C" stroke="#5A3B4D" strokeWidth="2.2" />
    <circle cx="73" cy="82" r="5" fill="#FCE79C" stroke="#5A3B4D" strokeWidth="2.2" />
  </svg>
);

export const RibbonBowSvg: React.FC<SvgProps & { color?: string }> = ({
  className = 'w-12 h-8',
  color = '#FF8DC0',
}) => (
  <svg viewBox="0 0 80 50" className={className} fill="none" aria-hidden="true">
    <path
      d="M36 24 L20 44 L31 41 L38 28 Z"
      fill={color}
      stroke="#C84B82"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M44 24 L60 44 L49 41 L42 28 Z"
      fill={color}
      stroke="#C84B82"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M37 22 C24 5, 6 9, 8 23 C10 34, 27 33, 37 25 Z"
      fill={color}
      stroke="#C84B82"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M43 22 C56 5, 74 9, 72 23 C70 34, 53 33, 43 25 Z"
      fill={color}
      stroke="#C84B82"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <circle cx="40" cy="23" r="6.5" fill="#FFB3D6" stroke="#C84B82" strokeWidth="2.4" />
  </svg>
);

export const PastelFlowerSvg: React.FC<SvgProps & { petalColor?: string }> = ({
  className = 'w-8 h-8',
  petalColor = '#FFC6DF',
}) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
    <circle cx="24" cy="12" r="7.5" fill={petalColor} stroke="#C84B82" strokeWidth="1.6" />
    <circle cx="35.5" cy="20" r="7.5" fill={petalColor} stroke="#C84B82" strokeWidth="1.6" />
    <circle cx="31" cy="33.5" r="7.5" fill={petalColor} stroke="#C84B82" strokeWidth="1.6" />
    <circle cx="17" cy="33.5" r="7.5" fill={petalColor} stroke="#C84B82" strokeWidth="1.6" />
    <circle cx="12.5" cy="20" r="7.5" fill={petalColor} stroke="#C84B82" strokeWidth="1.6" />
    <circle cx="24" cy="23.5" r="6" fill="#FFE680" stroke="#C84B82" strokeWidth="1.5" />
  </svg>
);
