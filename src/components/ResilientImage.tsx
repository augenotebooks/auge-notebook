import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  darkSurface?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'AUGE Notebooks',
  darkSurface = true,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-8 text-center ${
          darkSurface
            ? 'bg-gradient-to-br from-[#1d1d1f] via-[#0a0a0c] to-black text-[#f5f5f7]'
            : 'bg-gradient-to-br from-[#f5f5f7] via-[#e8e8ed] to-[#d2d2d7] text-[#1d1d1f]'
        } ${className}`}
      >
        <svg
          width="64"
          height="42"
          viewBox="0 0 64 42"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-60"
        >
          <rect
            x="6"
            y="2"
            width="52"
            height="32"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M2 37.5H62"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="text-sm font-medium tracking-tight opacity-75">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
