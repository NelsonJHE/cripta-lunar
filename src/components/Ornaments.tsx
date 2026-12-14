import React, { useEffect, useRef } from 'react';
import { EmblemId } from '../types/library';
import { EmblemSvg } from './IconRepertoire';

export function GuardianAmbigramN() {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ambigramEl = svgRef.current;
    if (!ambigramEl) return;

    let currentAngle = 0;

    const rotateAmbigram = () => {
      if (prefersReduced.matches) return;
      currentAngle += 180;
      ambigramEl.style.transform = `rotate(${currentAngle}deg)`;
    };

    const intervalId = window.setInterval(rotateAmbigram, 12000);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        ambigramEl.style.transform = 'none';
      }
    };

    prefersReduced.addEventListener('change', handleMotionChange);

    return () => {
      window.clearInterval(intervalId);
      prefersReduced.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div className="guardian-monogram select-none" aria-label="Ambigrama N">
      <svg
        ref={svgRef}
        id="guardian-ambigram-svg"
        viewBox="0 0 100 100"
        width="82"
        height="82"
        role="img"
        aria-label="Ambigrama N"
      >
        <defs>
          <filter id="n-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g
          filter="url(#n-glow)"
          fill="none"
          stroke="#F3ECE1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M 28 78 C 28 56, 29 36, 30 22 C 25 20, 20 22, 18 27" strokeWidth="3.2" />
          <path d="M 28 78 C 25 84, 19 85, 16 81" strokeWidth="2.2" />
          <path d="M 30 22 C 39 36, 61 64, 70 78" strokeWidth="4.2" />
          <path d="M 70 78 C 71 64, 72 44, 72 22 C 75 16, 81 15, 84 19" strokeWidth="2.2" />
          <path d="M 72 22 C 77 20, 82 22, 84 27" strokeWidth="3.2" />
        </g>
      </svg>
    </div>
  );
}

export function BookQuillEmblem({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 16C15 13 24 14 32 19C40 14 49 13 56 16V43C49 40 40 41 32 46C24 41 15 40 8 43V16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 20C18 18 25 19 32 23M12 25C18 23 25 24 32 28M12 30C18 28 25 29 32 33"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M52 20C46 18 39 19 32 23M52 25C46 23 39 24 32 28"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path d="M32 19V46" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M6 45C15 43 24 44 32 48C40 44 49 43 58 45"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M48 6C38 11 33 21 31 32C38 29 46 22 49 12C50 9 50 7 48 6Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M48 6L29 36" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function FleurDeLisIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16 3C14.2 6.4 13.6 9.8 14.3 13.6C13.8 14.5 13.8 15.8 14.5 16.8H11.6C11.9 14.1 11.4 11.4 9.3 9.7C7.6 8.3 5.2 8.7 4.4 10.6C3.7 12.2 4.7 14.1 6.4 14.5C7.6 14.8 8.7 14 8.9 12.9C9.8 13.6 10 15.2 9.6 16.8H7.2V18.6H9.9C9.6 20.6 8.4 22.1 6.5 22.8C7.7 23.6 9.5 23.3 10.8 22.2C12.2 21 12.9 19.8 13.3 18.6H14.8C14.5 21.8 14.1 25.1 16 28.5C17.9 25.1 17.5 21.8 17.2 18.6H18.7C19.1 19.8 19.8 21 21.2 22.2C22.5 23.3 24.3 23.6 25.5 22.8C23.6 22.1 22.4 20.6 22.1 18.6H24.8V16.8H22.4C22 15.2 22.2 13.6 23.1 12.9C23.3 14 24.4 14.8 25.6 14.5C27.3 14.1 28.3 12.2 27.6 10.6C26.8 8.7 24.4 8.3 22.7 9.7C20.6 11.4 20.1 14.1 20.4 16.8H17.5C18.2 15.8 18.2 14.5 17.7 13.6C18.4 9.8 17.8 6.4 16 3Z" />
    </svg>
  );
}

export function FleurDeLisDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 w-full ${className}`} aria-hidden="true">
      <div className="flex-1 flex items-center">
        <span className="w-1.5 h-1.5 rotate-45 bg-[#8E735B]/55 dark:bg-[#C89E62]/55 shrink-0" />
        <div className="h-[1px] flex-1 bg-gradient-to-r from-[#8E735B]/55 via-[#8E735B]/45 to-[#8E735B]/20 dark:from-[#C89E62]/55 dark:via-[#C89E62]/40 dark:to-[#C89E62]/15" />
      </div>
      <FleurDeLisIcon className="w-5 h-5 text-[#4B2D28] dark:text-[#D4AF7A] shrink-0 transition-colors duration-300" />
      <div className="flex-1 flex items-center">
        <div className="h-[1px] flex-1 bg-gradient-to-l from-[#8E735B]/55 via-[#8E735B]/45 to-[#8E735B]/20 dark:from-[#C89E62]/55 dark:via-[#C89E62]/40 dark:to-[#C89E62]/15" />
        <span className="w-1.5 h-1.5 rotate-45 bg-[#8E735B]/55 dark:bg-[#C89E62]/55 shrink-0" />
      </div>
    </div>
  );
}

export function FlourishDivider({
  className = '',
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={`flex items-center justify-center gap-2.5 ${className}`} aria-hidden="true">
      <span className="h-[1px] flex-1 max-w-[90px] bg-gradient-to-r from-transparent to-current opacity-45" />
      <svg
        viewBox="0 0 24 12"
        className={compact ? 'w-4 h-2.5 opacity-80' : 'w-5 h-3 opacity-85'}
        fill="currentColor"
      >
        <path d="M12 1L14.5 6L12 11L9.5 6L12 1ZM5 6C7 4.2 8.5 5 9.5 6C8.5 7 7 7.8 5 6ZM19 6C17 4.2 15.5 5 14.5 6C15.5 7 17 7.8 19 6Z" />
      </svg>
      <span className="h-[1px] flex-1 max-w-[90px] bg-gradient-to-l from-transparent to-current opacity-45" />
    </div>
  );
}

/** Delicate watercolor dried-leaves botanical sketch for stat cards */
export function WatercolorLeavesCorner({
  className = '',
  variant = 1,
}: {
  className?: string;
  variant?: 1 | 2 | 3;
}) {
  const uid = `wl-${variant}`;
  return (
    <svg viewBox="0 0 130 92" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9C7A58" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#B88E68" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#7C5348" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`${uid}-b`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8A694F" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#C8A57E" stopOpacity="0.18" />
        </linearGradient>
      </defs>

      {/* Main dried stem */}
      <path
        d="M126 88C101 77 77 59 56 32"
        stroke="#7D604B"
        strokeOpacity="0.45"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M94 69C84 52 80 39 83 22"
        stroke="#7D604B"
        strokeOpacity="0.35"
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Watercolor wash leaves */}
      <path
        d="M84 62C79 44 88 28 104 20C102 38 95 53 84 62Z"
        fill={`url(#${uid}-a)`}
        stroke="#7D5E49"
        strokeOpacity="0.38"
        strokeWidth="0.85"
      />
      <path
        d="M84 62C91 48 97 34 103 21"
        stroke="#6B4D3B"
        strokeOpacity="0.32"
        strokeWidth="0.7"
      />

      <path
        d="M68 48C50 45 34 52 24 66C41 67 57 60 68 48Z"
        fill={`url(#${uid}-b)`}
        stroke="#7D5E49"
        strokeOpacity="0.36"
        strokeWidth="0.85"
      />
      <path
        d="M68 48C53 51 39 57 26 65"
        stroke="#6B4D3B"
        strokeOpacity="0.3"
        strokeWidth="0.7"
      />

      <path
        d="M56 32C43 22 36 12 37 2C49 7 56 18 56 32Z"
        fill={`url(#${uid}-a)`}
        stroke="#7D5E49"
        strokeOpacity="0.34"
        strokeWidth="0.8"
      />

      <path
        d="M98 73C104 59 114 51 126 49C121 63 111 71 98 73Z"
        fill={`url(#${uid}-b)`}
        stroke="#7D5E49"
        strokeOpacity="0.36"
        strokeWidth="0.8"
      />

      {/* Tiny dried botanical buds */}
      <circle cx="71" cy="24" r="2.2" fill="#9A6D54" fillOpacity="0.35" />
      <circle cx="44" cy="40" r="1.8" fill="#8D6C52" fillOpacity="0.3" />
    </svg>
  );
}

/** Victorian ornamental L-corner bracket for Guardian card & Collection covers */
export function VictorianCorner({
  className = '',
  position = 'tl',
}: {
  className?: string;
  position?: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const rotateMap = {
    tl: '',
    tr: 'scale(-1, 1)',
    bl: 'scale(1, -1)',
    br: 'scale(-1, -1)',
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ transform: rotateMap[position] }}
      aria-hidden="true"
    >
      <path
        d="M2 14V4C2 2.9 2.9 2 4 2H14"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M5 10V5H10"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      <circle cx="5" cy="5" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Custom SVG Die: initial 5-dot face, rotates and changes face to 3/6 on hover */
export function GuardianDiceIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span className={`relative inline-flex items-center justify-center ${className}`} aria-hidden="true">
      {/* Face 5 (initial) */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-full h-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-180 group-hover:scale-75 group-hover:opacity-0"
      >
        <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="8" cy="8" r="1.35" fill="currentColor" />
        <circle cx="16" cy="8" r="1.35" fill="currentColor" />
        <circle cx="12" cy="12" r="1.35" fill="currentColor" />
        <circle cx="8" cy="16" r="1.35" fill="currentColor" />
        <circle cx="16" cy="16" r="1.35" fill="currentColor" />
      </svg>
      {/* Face 6 (revealed on hover rotation) */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-full h-full absolute inset-0 opacity-0 scale-75 -rotate-90 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 group-hover:scale-100 group-hover:rotate-0"
      >
        <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="8.5" cy="7.5" r="1.3" fill="currentColor" />
        <circle cx="15.5" cy="7.5" r="1.3" fill="currentColor" />
        <circle cx="8.5" cy="12" r="1.3" fill="currentColor" />
        <circle cx="15.5" cy="12" r="1.3" fill="currentColor" />
        <circle cx="8.5" cy="16.5" r="1.3" fill="currentColor" />
        <circle cx="15.5" cy="16.5" r="1.3" fill="currentColor" />
      </svg>
    </span>
  );
}

export function CollectionEmblem({
  type,
  className = 'w-11 h-11',
}: {
  type: EmblemId | string;
  className?: string;
}) {
  return <EmblemSvg type={type} className={className} />;
}
