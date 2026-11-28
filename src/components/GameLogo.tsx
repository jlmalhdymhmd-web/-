import React from 'react';
import type { Language } from '../game/types';

export const GameLogo: React.FC<{ lang: Language; compact?: boolean }> = ({ lang, compact }) => {
  return (
    <div className={`flex flex-col items-center select-none ${compact ? 'scale-90' : ''}`}>
      <svg
        viewBox="0 0 460 185"
        className={
          compact
            ? 'w-48 max-w-full h-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]'
            : 'w-[min(230px,66vw)] sm:w-[310px] md:w-[360px] max-w-full h-auto drop-shadow-[0_12px_22px_rgba(0,0,0,0.75)]'
        }
        aria-label="JEDDAH RUN 3D - مغامرة الجري في جدة"
      >
        <defs>
          <linearGradient id="jrGoldCart" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff7ae" />
            <stop offset="42%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="jrRunGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#d9f99d" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id="jrRibbon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="jrSkyline" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Cartoon Jeddah Skyline & King Fahd Fountain Crest */}
        <g opacity="0.95">
          {/* Palm leaves left */}
          <path d="M110 52 C92 34 74 36 66 44 C82 44 95 48 106 56 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
          <path d="M114 48 C102 26 84 22 72 28 C90 32 102 40 110 52 Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" />
          {/* Skyline silhouettes */}
          <rect x="135" y="24" width="16" height="32" rx="3" fill="url(#jrSkyline)" stroke="#0f172a" strokeWidth="2" />
          <rect x="155" y="16" width="20" height="40" rx="3" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
          <path d="M230 6 L244 52 L216 52 Z" fill="#7dd3fc" stroke="#0284c7" strokeWidth="2" />
          <path d="M230 12 L238 52 L222 52 Z" fill="#e0f2fe" />
          <rect x="262" y="12" width="18" height="44" rx="3" fill="url(#jrSkyline)" stroke="#0f172a" strokeWidth="2" />
          <rect x="285" y="22" width="16" height="34" rx="3" fill="#0ea5e9" stroke="#0f172a" strokeWidth="2" />
          {/* Palm leaves right */}
          <path d="M348 52 C366 34 384 36 392 44 C376 44 363 48 352 56 Z" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
          <path d="M344 48 C356 26 374 22 386 28 C368 32 356 40 348 52 Z" fill="#22c55e" stroke="#052e16" strokeWidth="2" />
        </g>

        {/* Backing Cartoon Shield Board */}
        <rect
          x="36"
          y="42"
          width="388"
          height="96"
          rx="24"
          fill="#06223b"
          stroke="#0f172a"
          strokeWidth="6"
        />
        <rect
          x="40"
          y="46"
          width="380"
          height="88"
          rx="20"
          fill="#0b3154"
          stroke="#38bdf8"
          strokeWidth="3"
        />

        {/* JEDDAH (Chunky Subway Surfers Style 3D Extrude) */}
        <text
          x="230"
          y="92"
          textAnchor="middle"
          fontFamily="Outfit, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="50"
          letterSpacing="2.5"
          fill="#020617"
          transform="translate(0, 4)"
        >
          JEDDAH
        </text>
        <text
          x="230"
          y="92"
          textAnchor="middle"
          fontFamily="Outfit, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="50"
          letterSpacing="2.5"
          fill="url(#jrGoldCart)"
          stroke="#0f172a"
          strokeWidth="7"
          paintOrder="stroke"
        >
          JEDDAH
        </text>

        {/* RUN 3D */}
        <text
          x="230"
          y="130"
          textAnchor="middle"
          fontFamily="Outfit, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="36"
          letterSpacing="4"
          fill="#020617"
          transform="translate(0, 3)"
        >
          RUN 3D
        </text>
        <text
          x="230"
          y="130"
          textAnchor="middle"
          fontFamily="Outfit, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="36"
          letterSpacing="4"
          fill="url(#jrRunGrad)"
          stroke="#052e16"
          strokeWidth="7"
          paintOrder="stroke"
        >
          RUN 3D
        </text>

        {/* Cartoon Ribbon Banner: مغامرة الجري في جدة */}
        <path
          d="M58 140 L402 140 L392 174 L68 174 Z"
          fill="url(#jrRibbon)"
          stroke="#fde047"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text
          x="230"
          y="163"
          textAnchor="middle"
          fontFamily="Cairo, Outfit, sans-serif"
          fontWeight="900"
          fontSize="17"
          fill="#ffffff"
          stroke="#042f2e"
          strokeWidth="3"
          paintOrder="stroke"
        >
          {lang === 'ar' ? 'مغامرة الجري في جدة' : 'مغامرة الجري في جدة · JEDDAH'}
        </text>
      </svg>
    </div>
  );
};
