interface PackageArtworkProps {
  code: string;
  variant?: 'card' | 'hero' | 'thumb';
  className?: string;
}

export function PackageArtwork({
  code,
  variant = 'card',
  className = '',
}: PackageArtworkProps) {
  const isHero = variant === 'hero';
  const isThumb = variant === 'thumb';

  const sizeClasses = isHero
    ? 'w-full h-[210px]'
    : isThumb
      ? 'w-full h-full'
      : 'w-[104px] h-[94px] sm:w-[116px] sm:h-[102px] rounded-[10px] shrink-0';

  const uid = `${code}-${variant}`;

  return (
    <div
      className={`relative overflow-hidden select-none bg-gradient-to-br from-[#F7FCF9] via-[#E5F6EC] to-[#D1EFE0] ${sizeClasses} ${className}`}
    >
      <svg
        viewBox="0 0 240 176"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="52%" stopColor="#E3F7EC" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#BCEAD1" stopOpacity="0.48" />
          </radialGradient>
          <radialGradient id={`emeraldHalo-${uid}`} cx="50%" cy="72%" r="36%">
            <stop offset="0%" stopColor="#26C26F" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#26C26F" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`pin-${uid}`} x1="18%" y1="4%" x2="86%" y2="96%">
            <stop offset="0%" stopColor="#9AF5C4" />
            <stop offset="28%" stopColor="#1FC26B" />
            <stop offset="68%" stopColor="#0D7E42" />
            <stop offset="100%" stopColor="#053B1F" />
          </linearGradient>
          <linearGradient id={`pinRim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E9FFF3" />
            <stop offset="50%" stopColor="#5BE29A" />
            <stop offset="100%" stopColor="#0F7740" />
          </linearGradient>
          <linearGradient id={`baseTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#EDF5F0" />
            <stop offset="100%" stopColor="#D3E7DC" />
          </linearGradient>
          <linearGradient id={`baseSideL-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DCE7E1" />
            <stop offset="100%" stopColor="#B8C9C0" />
          </linearGradient>
          <linearGradient id={`baseSideR-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9BB2A6" />
            <stop offset="100%" stopColor="#6D8679" />
          </linearGradient>
        </defs>

        <rect width="240" height="176" fill={`url(#glow-${uid})`} />
        <ellipse cx="120" cy="126" rx="88" ry="38" fill={`url(#emeraldHalo-${uid})`} />

        {/* Subtle floor ripples */}
        <g fill="none" stroke="#96D8B4" strokeOpacity="0.42" strokeWidth="1.2">
          <ellipse cx="120" cy="126" rx="76" ry="22" />
          <ellipse cx="120" cy="126" rx="100" ry="30" />
        </g>

        {/* Tier-specific subtle context silhouettes */}
        {code === 'CP-T2' && (
          <g fill="none" stroke="#22BA68" strokeOpacity="0.45" strokeWidth="2">
            <path d="M72 86 L120 46 L168 86" strokeLinejoin="round" />
            <path d="M84 82 L84 120 M156 82 L156 120" />
          </g>
        )}

        {(code === 'CP-T4' || code === 'CP-T5') && (
          <g fill="#7FC9A1" fillOpacity="0.32">
            <path d="M25 58 Q55 44 82 58 T140 50 T210 62 L210 92 Q155 104 95 90 T25 94 Z" />
          </g>
        )}

        {code === 'CP-T6' && (
          <g fill="#6DB890" fillOpacity="0.32">
            <rect x="28" y="64" width="18" height="62" rx="2" />
            <rect x="50" y="50" width="22" height="76" rx="2" />
            <rect x="172" y="54" width="20" height="72" rx="2" />
            <rect x="196" y="70" width="16" height="56" rx="2" />
          </g>
        )}

        {/* Isometric Metallic Silver + Emerald Chip Pedestal */}
        <g transform="translate(120, 126)">
          {/* Soft pedestal shadow */}
          <ellipse cx="0" cy="24" rx="64" ry="16" fill="#2A6D49" fillOpacity="0.22" />

          {/* Lower silver-white base slab */}
          <path d="M-54 8 L0 29 L0 39 L-54 18 Z" fill={`url(#baseSideL-${uid})`} />
          <path d="M0 29 L54 8 L54 18 L0 39 Z" fill={`url(#baseSideR-${uid})`} />
          <path
            d="M-54 8 L0 -12 L54 8 L0 29 Z"
            fill={`url(#baseTop-${uid})`}
            stroke="#C7DDD0"
            strokeWidth="1"
          />

          {/* Glowing emerald circuit layer between slabs */}
          <path d="M-50 4 L0 23 L0 27 L-50 8 Z" fill="#18B663" />
          <path d="M0 23 L50 4 L50 8 L0 27 Z" fill="#0E8847" />

          {/* Upper silver chamfered chip socket */}
          <path d="M-46 -4 L0 14 L0 22 L-46 4 Z" fill="#E3ECE7" />
          <path d="M0 14 L46 -4 L46 4 L0 22 Z" fill="#A9BCB2" />
          <path
            d="M-46 -4 L0 -21 L46 -4 L0 14 Z"
            fill={`url(#baseTop-${uid})`}
            stroke="#B6CEC1"
            strokeWidth="1"
          />

          {/* Corner mounting screws */}
          <circle cx="-33" cy="-4" r="1.8" fill="#6F8C7D" />
          <circle cx="33" cy="-4" r="1.8" fill="#6F8C7D" />
          <circle cx="0" cy="-15" r="1.8" fill="#6F8C7D" />
          <circle cx="0" cy="7" r="1.8" fill="#6F8C7D" />

          {/* Inner dark-emerald recessed socket */}
          <path
            d="M-24 -4 L0 -13 L24 -4 L0 5 Z"
            fill="#145634"
            stroke="#6DC395"
            strokeWidth="1"
          />
          <path
            d="M-19 -4 L0 -11 L19 -4 L0 3 Z"
            fill="#139D53"
            fillOpacity="0.6"
          />
        </g>

        {/* Orbital swirl around the hovering pin */}
        <ellipse
          cx="120"
          cy="86"
          rx="54"
          ry="13"
          fill="none"
          stroke="#46D68B"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeDasharray="64 28"
        />
        <ellipse
          cx="120"
          cy="89"
          rx="44"
          ry="10"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.7"
          strokeWidth="1.2"
          strokeDasharray="36 42"
        />

        {/* Small satellite signals for select tiers */}
        {(code === 'CP-T0' || code === 'CP-T1' || code === 'CP-T4') && (
          <g stroke="#19A357" strokeWidth="1.3" fill="none" opacity="0.75">
            <circle cx="72" cy="74" r="4.8" fill="#E6F8EE" />
            <circle cx="168" cy="76" r="4.8" fill="#E6F8EE" />
          </g>
        )}

        {/* Main 3D Glossy Metallic Emerald Pin */}
        <g transform="translate(120, 62)">
          {/* Right 3D thickness edge */}
          <path
            d="M2 -43 C21 -43 34 -28 34 -11 C34 10 13 31 2 48 C10 29 29 9 29 -11 C29 -28 17 -41 2 -43 Z"
            fill="#0A4C29"
            opacity="0.75"
          />
          <path
            d="M0 -43 C18 -43 31 -29 31 -12 C31 9 11 30 0 47 C-11 30 -31 9 -31 -12 C-31 -29 -18 -43 0 -43 Z"
            fill={`url(#pin-${uid})`}
            stroke={`url(#pinRim-${uid})`}
            strokeWidth="1.5"
          />

          {/* Crisp chrome specular highlight */}
          <path
            d="M-13 -34 C-21 -28 -24 -19 -23 -9"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.88"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M15 -31 C20 -26 23 -19 22 -11"
            fill="none"
            stroke="#A7F7CC"
            strokeOpacity="0.72"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Inner circular aperture */}
          <circle cx="0" cy="-13" r="13.5" fill="#094827" fillOpacity="0.55" />
          <circle cx="0" cy="-13" r="11" fill="#F2FBF6" />

          {/* Tier-specific glyph inside pin */}
          {code === 'CP-T0' ? (
            <rect
              x="-3.8"
              y="-19"
              width="7.6"
              height="12"
              rx="1.5"
              fill="none"
              stroke="#158A4B"
              strokeWidth="1.6"
            />
          ) : code === 'CP-T1' || code === 'CP-T3' ? (
            <g fill="#158A4B">
              <circle cx="0" cy="-16.2" r="2.7" />
              <path d="M-5 -9.5 C-5 -12.5 5 -12.5 5 -9.5 Z" />
            </g>
          ) : (
            <circle cx="0" cy="-13" r="7.5" fill="#DCF6E7" stroke="#22BA68" strokeWidth="1.2" />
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
