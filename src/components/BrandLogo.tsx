import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={compact ? 26 : 32}
        height={compact ? 26 : 32}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="16"
          cy="16"
          r="13.5"
          className="stroke-[#0B1220] dark:stroke-[#F7F5F0]"
          strokeWidth="1.6"
        />
        <ellipse
          cx="16"
          cy="16"
          rx="6.2"
          ry="13.5"
          stroke="#FF4B2B"
          strokeWidth="1.5"
        />
        <line
          x1="2.5"
          y1="16"
          x2="29.5"
          y2="16"
          stroke="#14B8A6"
          strokeWidth="1.35"
        />
        <path
          d="M5.5 9.5C8.5 11.1 12.1 12 16 12C19.9 12 23.5 11.1 26.5 9.5"
          className="stroke-[#0B1220]/45 dark:stroke-[#F7F5F0]/45"
          strokeWidth="1.1"
        />
        <path
          d="M5.5 22.5C8.5 20.9 12.1 20 16 20C19.9 20 23.5 20.9 26.5 22.5"
          className="stroke-[#0B1220]/45 dark:stroke-[#F7F5F0]/45"
          strokeWidth="1.1"
        />
      </svg>
      <span
        className={`font-editorial font-bold tracking-[0.14em] uppercase text-[#0B1220] dark:text-[#F7F5F0] whitespace-nowrap ${
          compact ? 'text-lg' : 'text-xl sm:text-2xl'
        }`}
      >
        TERRAVOX
      </span>
    </span>
  );
};
