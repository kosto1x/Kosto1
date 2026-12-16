interface PackageArtworkProps {
  code: string;
  variant?: 'card' | 'hero';
}

export function PackageArtwork({ code, variant = 'card' }: PackageArtworkProps) {
  const isHero = variant === 'hero';

  return (
    <div
      className={`relative overflow-hidden select-none bg-gradient-to-br from-[#DDF4E7] via-[#C6EDD8] to-[#B4E4CA] ${
        isHero ? 'w-full h-[210px]' : 'w-[104px] h-[94px] sm:w-[116px] sm:h-[102px] rounded-[10px] shrink-0'
      }`}
    >
      <svg
        viewBox="0 0 240 170"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${code}-${variant}`} cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#CEEFDD" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#A9DEC2" stopOpacity="0.2" />
          </radialGradient>
          <linearGradient id={`pin-${code}-${variant}`} x1="25%" y1="5%" x2="80%" y2="95%">
            <stop offset="0%" stopColor="#6EE7A8" />
            <stop offset="45%" stopColor="#1DB965" />
            <stop offset="100%" stopColor="#0E6F3C" />
          </linearGradient>
          <linearGradient id={`baseTop-${code}-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5FBF7" />
            <stop offset="100%" stopColor="#CBEAD8" />
          </linearGradient>
          <linearGradient id={`baseSide-${code}-${variant}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9ED4B6" />
            <stop offset="100%" stopColor="#72B993" />
          </linearGradient>
        </defs>

        <rect width="240" height="170" fill={`url(#glow-${code}-${variant})`} />

        {/* Subtle context backdrop per tier */}
        {(code === 'BN-F' || code === 'CP-T3') && (
          <g fill="none" stroke="#8AD0AA" strokeOpacity="0.55" strokeWidth="1.3">
            <ellipse cx="120" cy="128" rx="68" ry="20" />
            <ellipse cx="120" cy="128" rx="92" ry="28" />
          </g>
        )}

        {code === 'CP-T2' && (
          <g fill="none" stroke="#22BA68" strokeOpacity="0.5" strokeWidth="2.2">
            <path d="M72 86 L120 46 L168 86" strokeLinejoin="round" />
            <path d="M84 82 L84 120 M156 82 L156 120" />
          </g>
        )}

        {(code === 'CP-T4' || code === 'CP-T5') && (
          <g fill="#7FC9A1" fillOpacity="0.35">
            <path d="M25 58 Q55 44 82 58 T140 50 T210 62 L210 92 Q155 104 95 90 T25 94 Z" />
          </g>
        )}

        {code === 'CP-T6' && (
          <g fill="#6DB890" fillOpacity="0.35">
            <rect x="28" y="64" width="18" height="62" rx="2" />
            <rect x="50" y="50" width="22" height="76" rx="2" />
            <rect x="172" y="54" width="20" height="72" rx="2" />
            <rect x="196" y="70" width="16" height="56" rx="2" />
          </g>
        )}

        {/* Isometric Pedestal */}
        <g transform="translate(120, 122)">
          {/* Shadow */}
          <ellipse cx="0" cy="22" rx="56" ry="15" fill="#428B64" fillOpacity="0.18" />
          {/* Lower slab */}
          <path
            d="M-48 8 L0 26 L48 8 L48 16 L0 34 L-48 16 Z"
            fill={`url(#baseSide-${code}-${variant})`}
          />
          <path
            d="M-48 8 L0 -10 L48 8 L0 26 Z"
            fill={`url(#baseTop-${code}-${variant})`}
            stroke="#83C9A3"
            strokeWidth="1"
          />
          {/* Upper chip socket */}
          <path
            d="M-36 -2 L0 12 L36 -2 L36 4 L0 18 L-36 4 Z"
            fill="#88CAA5"
          />
          <path
            d="M-36 -2 L0 -16 L36 -2 L0 12 Z"
            fill="#EFFAF3"
            stroke="#73C396"
            strokeWidth="1"
          />
          <path
            d="M-21 -2 L0 -10 L21 -2 L0 6 Z"
            fill="#24B767"
            fillOpacity="0.25"
            stroke="#22BA68"
            strokeWidth="1"
          />
        </g>

        {/* Orbital Ring */}
        <ellipse
          cx="120"
          cy="104"
          rx="52"
          ry="13"
          fill="none"
          stroke="#27B96A"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        <circle cx="72" cy="100" r="2.6" fill="#18A358" />
        <circle cx="168" cy="102" r="2.6" fill="#18A358" />

        {/* Small satellite signals */}
        {(code === 'CP-T0' || code === 'CP-T1' || code === 'CP-T4') && (
          <g stroke="#19A357" strokeWidth="1.3" fill="none" opacity="0.75">
            <circle cx="74" cy="78" r="5" fill="#E6F8EE" />
            <circle cx="166" cy="80" r="5" fill="#E6F8EE" />
          </g>
        )}

        {/* Main 3D Glossy Emerald Pin */}
        <g transform="translate(120, 62)">
          <path
            d="M0 -40 C17 -40 29 -27 29 -11 C29 8 10 27 0 42 C-10 27 -29 8 -29 -11 C-29 -27 -17 -40 0 -40 Z"
            fill={`url(#pin-${code}-${variant})`}
            stroke="#98F5C3"
            strokeWidth="1.2"
          />
          {/* Gloss highlight */}
          <path
            d="M-12 -31 C-19 -26 -22 -18 -21 -10"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Inner white badge */}
          <circle cx="0" cy="-12" r="13.5" fill="#FFFFFF" fillOpacity="0.94" />
          <circle cx="0" cy="-12" r="10.8" fill="#E6F8EE" stroke="#22BA68" strokeWidth="1.2" />

          {/* Tier-specific glyph inside pin */}
          {code === 'CP-T0' ? (
            <rect
              x="-3.8"
              y="-18"
              width="7.6"
              height="12"
              rx="1.5"
              fill="none"
              stroke="#158A4B"
              strokeWidth="1.5"
            />
          ) : code === 'CP-T1' || code === 'CP-T3' ? (
            <g fill="#158A4B">
              <circle cx="0" cy="-15.2" r="2.7" />
              <path d="M-5 -8.5 C-5 -11.5 5 -11.5 5 -8.5 Z" />
            </g>
          ) : (
            <circle cx="0" cy="-12" r="4.2" fill="#18A358" />
          )}
        </g>
      </svg>

      {isHero && (
        <span className="absolute right-4 bottom-3 text-[20px] font-bold tracking-wide text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.22)]">
          {code}
        </span>
      )}
    </div>
  );
}
