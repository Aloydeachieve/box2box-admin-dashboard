'use client';

import React from 'react';

interface CountryFlagProps {
  country: string;
  size?: number;
}

export const CountryFlag: React.FC<CountryFlagProps> = ({ country, size = 24 }) => {
  const normalized = country.trim().toLowerCase();

  if (normalized === 'nigeria') {
    return (
      <img
        src="/image/Nigeria.svg"
        alt="Nigeria flag"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />
    );
  }

  if (normalized === 'algeria') {
    return (
      <img
        src="/image/algeria.svg"
        alt="Algeria flag"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
        }}
      />
    );
  }

  const clipId = `flag-clip-${normalized.replace(/\s+/g, '-')}`;

  const renderSvgContent = () => {
    switch (normalized) {
      case 'ghana':
        return (
          <>
            <rect width="24" height="8" y="0" fill="#CE1126" />
            <rect width="24" height="8" y="8" fill="#FCD116" />
            <rect width="24" height="8" y="16" fill="#006B3F" />
            <polygon points="12,8.5 13,11.5 16,11.5 13.5,13.2 14.5,16 12,14.2 9.5,16 10.5,13.2 8,11.5 11,11.5" fill="#000000" />
          </>
        );
      case 'kenya':
        return (
          <>
            <rect width="24" height="6" y="0" fill="#000000" />
            <rect width="24" height="1.5" y="6" fill="#FFFFFF" />
            <rect width="24" height="9" y="7.5" fill="#BB0000" />
            <rect width="24" height="1.5" y="16.5" fill="#FFFFFF" />
            <rect width="24" height="6" y="18" fill="#006600" />
            <ellipse cx="12" cy="12" rx="3" ry="5" fill="#BB0000" stroke="#FFFFFF" strokeWidth="1" />
          </>
        );
      case 'south africa':
        return (
          <>
            <rect width="24" height="12" y="0" fill="#E03C31" />
            <rect width="24" height="12" y="12" fill="#001489" />
            <polygon points="0,0 14,12 0,24" fill="#007749" />
            <polygon points="0,4 9,12 0,20" fill="#FFB81C" />
            <polygon points="0,6 7,12 0,18" fill="#000000" />
          </>
        );
      case 'united kingdom':
        return (
          <>
            <rect width="24" height="24" fill="#012169" />
            <path d="M0,0 L24,24 M24,0 L0,24" stroke="#FFFFFF" strokeWidth="4" />
            <path d="M0,0 L24,24 M24,0 L0,24" stroke="#C8102E" strokeWidth="2" />
            <path d="M12,0 V24 M0,12 H24" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M12,0 V24 M0,12 H24" stroke="#C8102E" strokeWidth="3.5" />
          </>
        );
      case 'albania':
        return (
          <>
            <rect width="24" height="24" fill="#E41E20" />
            <circle cx="12" cy="12" r="4.5" fill="#000000" />
          </>
        );
      case 'angola':
        return (
          <>
            <rect width="24" height="12" y="0" fill="#CC092F" />
            <rect width="24" height="12" y="12" fill="#000000" />
            <circle cx="12" cy="12" r="4" fill="none" stroke="#FFCB00" strokeWidth="1.8" strokeDasharray="8 2" />
          </>
        );
      case 'australia':
        return (
          <>
            <rect width="24" height="24" fill="#00008B" />
            <rect width="12" height="12" fill="#012169" />
            <path d="M6,0 V12 M0,6 H12" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M6,0 V12 M0,6 H12" stroke="#C8102E" strokeWidth="1.4" />
            <circle cx="18" cy="7" r="1.3" fill="#FFFFFF" />
            <circle cx="18" cy="16" r="1.5" fill="#FFFFFF" />
            <circle cx="14" cy="13" r="1.1" fill="#FFFFFF" />
          </>
        );
      case 'austria':
        return (
          <>
            <rect width="24" height="8" y="0" fill="#ED2939" />
            <rect width="24" height="8" y="8" fill="#FFFFFF" />
            <rect width="24" height="8" y="16" fill="#ED2939" />
          </>
        );
      case 'azerbaijan':
        return (
          <>
            <rect width="24" height="8" y="0" fill="#00B5E2" />
            <rect width="24" height="8" y="8" fill="#EF3340" />
            <rect width="24" height="8" y="16" fill="#509E2F" />
            <circle cx="12" cy="12" r="2.5" fill="#FFFFFF" />
          </>
        );
      case 'canada':
        return (
          <>
            <rect width="6" height="24" x="0" fill="#FF0000" />
            <rect width="12" height="24" x="6" fill="#FFFFFF" />
            <rect width="6" height="24" x="18" fill="#FF0000" />
            <polygon points="12,6 13.5,11 16,10.5 14,14 15,17 12,15.5 9,17 10,14 8,10.5 10.5,11" fill="#FF0000" />
          </>
        );
      case 'egypt':
        return (
          <>
            <rect width="24" height="8" y="0" fill="#CE1126" />
            <rect width="24" height="8" y="8" fill="#FFFFFF" />
            <rect width="24" height="8" y="16" fill="#000000" />
            <circle cx="12" cy="12" r="2" fill="#C09300" />
          </>
        );
      case 'germany':
        return (
          <>
            <rect width="24" height="8" y="0" fill="#000000" />
            <rect width="24" height="8" y="8" fill="#DD0000" />
            <rect width="24" height="8" y="16" fill="#FFCE00" />
          </>
        );
      case 'rwanda':
        return (
          <>
            <rect width="24" height="12" y="0" fill="#00A1DE" />
            <rect width="24" height="6" y="12" fill="#FAD201" />
            <rect width="24" height="6" y="18" fill="#20603D" />
            <circle cx="18" cy="5.5" r="2.2" fill="#E5BE01" />
          </>
        );
      case 'united states':
        return (
          <>
            <rect width="24" height="24" fill="#FFFFFF" />
            <rect width="24" height="3.5" y="0" fill="#B22234" />
            <rect width="24" height="3.5" y="7" fill="#B22234" />
            <rect width="24" height="3.5" y="14" fill="#B22234" />
            <rect width="24" height="3.5" y="21" fill="#B22234" />
            <rect width="12" height="12" fill="#3C3B6E" />
          </>
        );
      default:
        return (
          <>
            <rect width="24" height="24" fill="#3B82F6" />
            <circle cx="12" cy="12" r="6" fill="#10B981" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ borderRadius: '50%', flexShrink: 0, display: 'inline-block' }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="12" cy="12" r="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>{renderSvgContent()}</g>
    </svg>
  );
};
