import React from 'react';

export interface VyraLogoProps {
  variant?: 'mark' | 'full' | 'dark' | 'monochrome';
  size?: number;
  showTagline?: boolean;
  className?: string;
}

export const VyraLogo: React.FC<VyraLogoProps> = ({
  variant = 'mark',
  size = 28,
  showTagline = false,
  className = '',
}) => {
  const isDark = variant === 'dark';
  const isMono = variant === 'monochrome';

  const topFill = isMono ? 'currentColor' : '#6557E8';
  const midFill = isMono ? 'currentColor' : '#7667F8';
  const baseFill = isMono ? 'currentColor' : isDark ? '#EDE9FE' : '#171923';
  const textColor = isDark ? 'text-white' : 'text-[#171923]';
  const taglineColor = isDark ? 'text-[#B7ACFF]' : 'text-[#818597]';

  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden={variant !== 'mark'}
      role={variant === 'mark' ? 'img' : undefined}
      aria-label={variant === 'mark' ? 'VYRA' : undefined}
      className={variant === 'mark' ? className : 'shrink-0'}
    >
      <path
        d="M5 21.5L16 27.5L27 21.5L24.2 19.95L16 24.4L7.8 19.95L5 21.5Z"
        fill={baseFill}
        opacity={isMono ? 0.55 : 1}
      />
      <path
        d="M5 16L16 22L27 16L24.2 14.45L16 18.9L7.8 14.45L5 16Z"
        fill={midFill}
        opacity={isMono ? 0.8 : 1}
      />
      <path
        d="M16 4.5L27 10.5L16 16.5L5 10.5L16 4.5Z"
        fill={topFill}
      />
    </svg>
  );

  if (variant === 'mark') {
    return mark;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {mark}
      <span className="flex flex-col min-w-0 leading-none">
        <span
          className={`font-semibold tracking-[-0.03em] ${textColor}`}
          style={{ fontSize: Math.max(13, Math.round(size * 0.52)) }}
        >
          VYRA
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 tracking-[0.04em] uppercase font-medium ${taglineColor}`}
            style={{ fontSize: Math.max(9, Math.round(size * 0.31)) }}
          >
            Design. Define. Develop.
          </span>
        )}
      </span>
    </span>
  );
};
