import React, { useState } from 'react';
import type { ArticleMedia, EditorialPlateTheme } from '../types/news';

interface EditorialMediaProps {
  media: ArticleMedia;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
  zoomOnHover?: boolean;
}

const PLATE_PALETTES: Record<
  EditorialPlateTheme,
  { startHex: string; endHex: string; accent: string; secondary: string; label: string }
> = {
  diplomacy: {
    startHex: '#101C33',
    endHex: '#0B1220',
    accent: '#FF4B2B',
    secondary: '#14B8A6',
    label: 'Global Dispatch',
  },
  finance: {
    startHex: '#102033',
    endHex: '#0B1220',
    accent: '#14B8A6',
    secondary: '#E2E8F0',
    label: 'Markets & Trade',
  },
  tech: {
    startHex: '#141E30',
    endHex: '#0B1220',
    accent: '#14B8A6',
    secondary: '#FF4B2B',
    label: 'Technology Desk',
  },
  climate: {
    startHex: '#0D292F',
    endHex: '#0B1220',
    accent: '#14B8A6',
    secondary: '#93C5FD',
    label: 'Climate & Earth',
  },
  science: {
    startHex: '#16203D',
    endHex: '#0B1220',
    accent: '#38BDF8',
    secondary: '#14B8A6',
    label: 'Science Observatory',
  },
  health: {
    startHex: '#122E33',
    endHex: '#0B1220',
    accent: '#14B8A6',
    secondary: '#F8FAFC',
    label: 'Global Health',
  },
  sports: {
    startHex: '#1E1A2B',
    endHex: '#0B1220',
    accent: '#FF4B2B',
    secondary: '#F59E0B',
    label: 'Sports Analytics',
  },
  culture: {
    startHex: '#2A1F1C',
    endHex: '#0B1220',
    accent: '#E07A5F',
    secondary: '#F4F1EA',
    label: 'Culture & Arts',
  },
  politics: {
    startHex: '#182238',
    endHex: '#0B1220',
    accent: '#FF4B2B',
    secondary: '#CBD5E1',
    label: 'Policy & Governance',
  },
  opinion: {
    startHex: '#1C1E2E',
    endHex: '#0B1220',
    accent: '#FF4B2B',
    secondary: '#14B8A6',
    label: 'Editorial Column',
  },
};

const EditorialSvgPlate: React.FC<{ theme: EditorialPlateTheme; alt: string }> = ({
  theme,
  alt,
}) => {
  const palette = PLATE_PALETTES[theme];

  return (
    <div
      role="img"
      aria-label={alt}
      className="relative w-full h-full overflow-hidden flex items-center justify-center"
      style={{
        background: `linear-gradient(135deg, ${palette.startHex} 0%, ${palette.endHex} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 400 260"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${theme}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.startHex} />
            <stop offset="100%" stopColor={palette.endHex} />
          </linearGradient>
          <pattern
            id={`grid-${theme}`}
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="rgba(247,245,240,0.06)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="400" height="260" fill={`url(#bg-${theme})`} />
        <rect width="400" height="260" fill={`url(#grid-${theme})`} />

        {/* Architectural / Cartographic geometric motif */}
        <circle
          cx="285"
          cy="128"
          r="92"
          fill="none"
          stroke={palette.secondary}
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        <ellipse
          cx="285"
          cy="128"
          rx="42"
          ry="92"
          fill="none"
          stroke={palette.accent}
          strokeOpacity="0.48"
          strokeWidth="1.3"
        />
        <line
          x1="160"
          y1="128"
          x2="390"
          y2="128"
          stroke="rgba(247,245,240,0.16)"
          strokeWidth="1"
        />

        {(theme === 'finance' || theme === 'tech' || theme === 'science') && (
          <path
            d="M 28 210 L 82 178 L 132 192 L 188 136 L 245 152 L 308 92 L 372 104"
            fill="none"
            stroke={palette.accent}
            strokeWidth="2.4"
          />
        )}

        {(theme === 'climate' || theme === 'health' || theme === 'culture') && (
          <>
            <path
              d="M 0 212 Q 110 158 210 198 T 400 170 L 400 260 L 0 260 Z"
              fill={palette.accent}
              fillOpacity="0.16"
            />
            <path
              d="M 0 228 Q 130 185 250 214 T 400 196"
              fill="none"
              stroke={palette.secondary}
              strokeOpacity="0.38"
              strokeWidth="1.5"
            />
          </>
        )}

        {(theme === 'diplomacy' || theme === 'politics' || theme === 'opinion' || theme === 'sports') && (
          <>
            <rect
              x="36"
              y="52"
              width="124"
              height="156"
              fill="none"
              stroke="rgba(247,245,240,0.16)"
              strokeWidth="1"
            />
            <line
              x1="54"
              y1="88"
              x2="142"
              y2="88"
              stroke={palette.accent}
              strokeWidth="2.2"
            />
            <line
              x1="54"
              y1="108"
              x2="128"
              y2="108"
              stroke="rgba(247,245,240,0.3)"
              strokeWidth="1.5"
            />
            <line
              x1="54"
              y1="124"
              x2="136"
              y2="124"
              stroke="rgba(247,245,240,0.22)"
              strokeWidth="1.5"
            />
          </>
        )}
      </svg>

      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] tracking-[0.14em] uppercase font-medium text-[#F7F5F0]/80">
        <span>{palette.label}</span>
        <span className="font-mono-tabular text-[#F7F5F0]/55">TERRAVOX ARCHIVE</span>
      </div>
    </div>
  );
};

export const EditorialMedia: React.FC<EditorialMediaProps> = ({
  media,
  aspectClass = 'aspect-[16/10]',
  className = '',
  priority = false,
  zoomOnHover = true,
}) => {
  const [imgError, setImgError] = useState(false);

  const showPhoto = media.type === 'photo' && Boolean(media.src) && !imgError;
  const isPortraitPhoto = Boolean(media.src?.includes('portrait'));

  return (
    <div
      className={`relative overflow-hidden bg-[#111A2E] ${aspectClass} ${className}`}
    >
      {showPhoto ? (
        <img
          src={media.src}
          alt={media.alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover ${
            isPortraitPhoto ? 'object-[50%_20%]' : 'object-center'
          } transition-transform duration-500 ease-out ${
            zoomOnHover ? 'group-hover:scale-[1.03]' : ''
          }`}
        />
      ) : (
        <div
          className={`w-full h-full transition-transform duration-500 ease-out ${
            zoomOnHover ? 'group-hover:scale-[1.03]' : ''
          }`}
        >
          <EditorialSvgPlate theme={media.plateTheme} alt={media.alt} />
        </div>
      )}
    </div>
  );
};
