import React from 'react';

type BrandLogoProps = {
  compact?: boolean;
  className?: string;
};

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  return (
    <span className={`brand-logo ${compact ? 'brand-logo-compact' : ''} ${className}`}>
      <svg
        className="brand-logo-mark"
        viewBox="0 0 48 48"
        role="img"
        aria-label="Mkulima MSmart"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="1" y="1" width="46" height="46" rx="14" fill="#174D35" />
        <path
          d="M24 30C14 27 12 19 14 12C23 12 29 17 29 24C29 27 27 29 24 30Z"
          fill="#A8CF91"
        />
        <path
          d="M24 30C34 27 37 20 35 14C28 14 23 18 22 24"
          fill="#E5BD62"
        />
        <path d="M24 30V36" stroke="#F7F4E9" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M11 36C17 33 31 33 37 36" stroke="#F7F4E9" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M15 40C20 38 28 38 33 40" stroke="#A8CF91" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span className="brand-logo-name">
          <strong>Mkulima</strong>
          <span>MSmart</span>
        </span>
      )}
    </span>
  );
}
