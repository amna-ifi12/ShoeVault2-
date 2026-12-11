import React from 'react';

interface StudioFootwearRenderProps {
  variant: string;
  title?: string;
  accentHex?: string;
  className?: string;
}

export const StudioFootwearRender: React.FC<StudioFootwearRenderProps> = ({
  variant,
  title = 'ShoeVault Studio Render',
  accentHex = '#1E40AF',
  className = '',
}) => {
  const key = variant.replace('svg://', '');

  if (key === 'sole-traction') {
    return (
      <svg
        viewBox="0 0 600 450"
        role="img"
        aria-label={`${title} outsole traction geometry`}
        className={`w-full h-full bg-[#ECEAE3] ${className}`}
      >
        <defs>
          <radialGradient id="soleGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#FAF9F6" />
            <stop offset="100%" stopColor="#E4E0D6" />
          </radialGradient>
        </defs>
        <rect width="600" height="450" fill="url(#soleGlow)" />
        <g stroke="#CFCAC0" strokeWidth="1" strokeDasharray="4 4">
          <line x1="60" y1="225" x2="540" y2="225" />
          <line x1="300" y1="45" x2="300" y2="405" />
        </g>
        <g transform="translate(115, 110)">
          <path
            d="M40,120 C20,75 45,25 110,20 C190,14 275,28 335,58 C375,78 380,140 335,165 C270,200 180,205 105,190 C55,180 52,152 40,120 Z"
            fill="#F8F7F4"
            stroke="#171715"
            strokeWidth="2.5"
          />
          <path
            d="M64,118 C48,80 68,42 120,38 C185,33 255,44 312,70 C342,84 345,130 310,150 C255,180 175,184 114,172 C78,165 74,142 64,118 Z"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          {[95, 125, 155, 185, 215, 245, 275, 305].map((x, idx) => (
            <path
              key={x}
              d={`M${x},${58 + (idx % 2) * 8} L${x + 14},${108} L${x},${158 - (idx % 2) * 8}`}
              fill="none"
              stroke="#171715"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.72"
            />
          ))}
          <ellipse cx="115" cy="110" rx="22" ry="30" fill={accentHex} fillOpacity="0.14" stroke={accentHex} strokeWidth="1.5" />
          <ellipse cx="278" cy="108" rx="34" ry="40" fill={accentHex} fillOpacity="0.1" stroke={accentHex} strokeWidth="1.5" />
        </g>
        <text x="36" y="42" fill="#5D5B55" fontSize="11" fontFamily="JetBrains Mono, monospace">
          OUTSOLE TRACTION GEOMETRY · DUAL-ZONE COMPOUND
        </text>
        <text x="36" y="420" fill="#5D5B55" fontSize="11" fontFamily="JetBrains Mono, monospace">
          FOREFOOT FLEX GROOVES · HEEL IMPACT POD
        </text>
      </svg>
    );
  }

  if (key.startsWith('blueprint-')) {
    return (
      <svg
        viewBox="0 0 600 450"
        role="img"
        aria-label={`${title} technical profile schematic`}
        className={`w-full h-full bg-[#ECEAE3] ${className}`}
      >
        <defs>
          <linearGradient id="plinthShade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F5F3EE" />
            <stop offset="100%" stopColor="#DFDBD0" />
          </linearGradient>
        </defs>
        <rect width="600" height="450" fill="url(#plinthShade)" />
        <g stroke="#D5D0C5" strokeWidth="1">
          {[90, 150, 210, 270, 330, 390].map((y) => (
            <line key={y} x1="40" y1={y} x2="560" y2={y} />
          ))}
          {[120, 200, 280, 360, 440].map((x) => (
            <line key={x} x1={x} y1="40" x2={x} y2="410" />
          ))}
        </g>
        <g transform="translate(80, 120)">
          <path
            d="M40,175 L40,120 C40,95 65,65 95,45 L145,25 C175,65 215,90 275,96 L385,115 C420,122 435,145 432,175 Z"
            fill="#FFFFFF"
            stroke="#171715"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M36,175 L436,175 C438,195 426,208 395,208 L64,208 C42,208 34,195 36,175 Z"
            fill="#ECEAE3"
            stroke="#171715"
            strokeWidth="2.5"
          />
          <path
            d="M46,184 L426,184"
            stroke={accentHex}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M115,48 C135,95 160,125 225,135 L335,145"
            fill="none"
            stroke="#5D5B55"
            strokeWidth="1.75"
            strokeDasharray="6 4"
          />
          <circle cx="96" cy="186" r="10" fill="none" stroke={accentHex} strokeWidth="2" />
          <line x1="96" y1="186" x2="96" y2="235" stroke={accentHex} strokeWidth="1.25" />
          <text x="108" y="238" fill="#171715" fontSize="11" fontFamily="JetBrains Mono, monospace">
            BIO-EVA HEEL CRADLE (8MM DROP)
          </text>
        </g>
        <text x="36" y="42" fill="#5D5B55" fontSize="11" fontFamily="JetBrains Mono, monospace">
          STUDIO SCHEMATIC · STRUCTURAL LAST PROFILE
        </text>
      </svg>
    );
  }

  if (key === 'slide-recovery') {
    return (
      <svg
        viewBox="0 0 600 450"
        role="img"
        aria-label={`${title} studio render on travertine plinth`}
        className={`w-full h-full bg-[#ECEAE3] ${className}`}
      >
        <defs>
          <linearGradient id="bgWall" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EFECE4" />
            <stop offset="100%" stopColor="#DDD8CD" />
          </linearGradient>
          <linearGradient id="slideBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F4F1EA" />
            <stop offset="65%" stopColor="#E1DBD0" />
            <stop offset="100%" stopColor="#CEC6B8" />
          </linearGradient>
          <linearGradient id="slideStrap" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAF8F3" />
            <stop offset="100%" stopColor="#D6CFC2" />
          </linearGradient>
          <filter id="softShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#171715" floodOpacity="0.16" />
          </filter>
        </defs>
        <rect width="600" height="450" fill="url(#bgWall)" />
        <rect x="75" y="295" width="450" height="92" rx="4" fill="#D4CEC1" />
        <rect x="75" y="295" width="450" height="16" fill="#E3DED3" />
        <ellipse cx="305" cy="296" rx="185" ry="14" fill="#171715" opacity="0.14" />
        <g transform="translate(105, 130)" filter="url(#softShadow)">
          <path
            d="M35,128 C25,112 36,92 65,92 L320,98 C365,99 390,118 386,142 C382,160 355,168 310,168 L74,168 C45,168 42,146 35,128 Z"
            fill="url(#slideBody)"
            stroke="#9C9589"
            strokeWidth="1.5"
          />
          <path
            d="M42,146 L380,146"
            stroke="#B6AEA0"
            strokeWidth="1.5"
            strokeDasharray="10 6"
          />
          <path
            d="M115,94 C122,42 162,18 225,22 C275,25 302,52 308,98 L252,97 C246,66 226,52 195,52 C164,52 148,70 144,94 Z"
            fill="url(#slideStrap)"
            stroke="#9C9589"
            strokeWidth="1.5"
          />
          <path
            d="M148,94 C162,74 232,74 248,96"
            fill="#C3BBA9"
            opacity="0.55"
          />
        </g>
      </svg>
    );
  }

  if (key === 'sandal-strata') {
    return (
      <svg
        viewBox="0 0 600 450"
        role="img"
        aria-label={`${title} studio render on limestone plinth`}
        className={`w-full h-full bg-[#ECEAE3] ${className}`}
      >
        <defs>
          <linearGradient id="sandalBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0EDE6" />
            <stop offset="100%" stopColor="#DDD7CB" />
          </linearGradient>
          <linearGradient id="corkSole" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C49E72" />
            <stop offset="100%" stopColor="#9B754B" />
          </linearGradient>
          <filter id="sandalShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#171715" floodOpacity="0.16" />
          </filter>
        </defs>
        <rect width="600" height="450" fill="url(#sandalBg)" />
        <rect x="80" y="302" width="440" height="86" rx="4" fill="#D5CFC2" />
        <rect x="80" y="302" width="440" height="14" fill="#E4DFD4" />
        <ellipse cx="300" cy="303" rx="185" ry="12" fill="#171715" opacity="0.14" />
        <g transform="translate(105, 132)" filter="url(#sandalShadow)">
          <path
            d="M42,140 L372,140 C384,140 388,154 382,165 C372,172 340,172 315,172 L68,172 C46,172 36,158 42,140 Z"
            fill="#2B2A28"
          />
          <path
            d="M46,120 C58,108 110,114 195,114 C285,114 358,108 374,124 L374,142 L42,142 Z"
            fill="url(#corkSole)"
          />
          <path
            d="M115,114 C122,64 152,44 188,46 C214,48 228,68 230,114 Z"
            fill="#D8CFC0"
            stroke="#8B8273"
            strokeWidth="1.5"
          />
          <path
            d="M238,114 C244,68 268,48 302,52 C328,55 340,74 342,115 Z"
            fill="#CFC5B4"
            stroke="#8B8273"
            strokeWidth="1.5"
          />
          <rect x="155" y="54" width="26" height="18" rx="3" fill="#5D5B55" />
          <rect x="275" y="58" width="26" height="18" rx="3" fill="#5D5B55" />
        </g>
      </svg>
    );
  }

  if (key === 'runner-knit') {
    return (
      <svg
        viewBox="0 0 600 450"
        role="img"
        aria-label={`${title} studio render`}
        className={`w-full h-full bg-[#ECEAE3] ${className}`}
      >
        <defs>
          <linearGradient id="knitBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EFF0EE" />
            <stop offset="100%" stopColor="#D9DDD9" />
          </linearGradient>
          <filter id="knitShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="11" floodColor="#171715" floodOpacity="0.16" />
          </filter>
        </defs>
        <rect width="600" height="450" fill="url(#knitBg)" />
        <rect x="75" y="300" width="450" height="90" rx="4" fill="#D1D4CF" />
        <rect x="75" y="300" width="450" height="14" fill="#E3E6E1" />
        <ellipse cx="305" cy="300" rx="185" ry="12" fill="#171715" opacity="0.15" />
        <g transform="translate(95, 112)" filter="url(#knitShadow)">
          <path
            d="M46,144 L54,84 C58,64 78,44 104,24 L132,12 C145,44 176,72 232,82 L360,108 C398,116 418,136 414,158 L44,158 Z"
            fill="#F4F5F3"
            stroke="#B4B8B2"
            strokeWidth="1.5"
          />
          <path
            d="M40,154 L416,154 C424,174 405,188 370,188 L62,188 C38,188 32,172 40,154 Z"
            fill="#FFFFFF"
            stroke="#B4B8B2"
            strokeWidth="1.5"
          />
          <path d="M44,166 C125,162 290,162 410,168" stroke="#1E40AF" strokeWidth="4" fill="none" />
          <path d="M88,42 L134,128" stroke="#D2D6D0" strokeWidth="3" strokeLinecap="round" />
          <path d="M112,26 L160,130" stroke="#D2D6D0" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 600 450"
      role="img"
      aria-label={`${title} studio render`}
      className={`w-full h-full bg-[#ECEAE3] ${className}`}
    >
      <defs>
        <linearGradient id="loaferBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EFECE6" />
          <stop offset="100%" stopColor="#DBD5CA" />
        </linearGradient>
        <linearGradient id="oxblood" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#632930" />
          <stop offset="100%" stopColor="#3B161A" />
        </linearGradient>
        <filter id="loaferShadow" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="11" floodColor="#171715" floodOpacity="0.18" />
        </filter>
      </defs>
      <rect width="600" height="450" fill="url(#loaferBg)" />
      <rect x="80" y="302" width="440" height="86" rx="4" fill="#D2CCC0" />
      <rect x="80" y="302" width="440" height="14" fill="#E3DDD2" />
      <ellipse cx="300" cy="303" rx="185" ry="12" fill="#171715" opacity="0.16" />
      <g transform="translate(100, 128)" filter="url(#loaferShadow)">
        <path
          d="M42,140 L48,76 C52,58 76,52 108,54 C148,57 174,80 218,86 L340,98 C382,102 406,120 402,144 L42,144 Z"
          fill="url(#oxblood)"
        />
        <path
          d="M36,144 L406,144 L402,166 L185,166 L185,156 L122,156 L122,172 L40,172 Z"
          fill="#1D1B1A"
        />
        <path
          d="M174,78 C210,84 236,92 260,100"
          stroke="#9E565E"
          strokeWidth="2"
          fill="none"
          strokeDasharray="4 3"
        />
        <rect x="192" y="74" width="48" height="18" rx="4" fill="#4A1D22" stroke="#2D1014" strokeWidth="1" />
      </g>
    </svg>
  );
};
