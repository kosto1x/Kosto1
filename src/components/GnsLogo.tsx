interface GnsLogoProps {
  size?: 'sm' | 'md';
}

export function GnsLogo({ size = 'md' }: GnsLogoProps) {
  const iconDim = size === 'sm' ? 'w-8 h-8' : 'w-[42px] h-[42px]';
  const textSize = size === 'sm' ? 'text-[18px]' : 'text-[22px]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDim} shrink-0`}
        aria-hidden="true"
      >
        {/* 6 faceted emerald hexagon ring segments matching the GNS P2P emblem */}
        {/* Top-Left facet */}
        <polygon
          points="24,2.5 5.4,13.25 14.7,18.6 24,13.25"
          fill="#55D38C"
        />
        {/* Top-Right facet */}
        <polygon
          points="24,2.5 42.6,13.25 33.3,18.6 24,13.25"
          fill="#2FC373"
        />
        {/* Right facet */}
        <polygon
          points="42.6,13.25 42.6,34.75 33.3,29.4 33.3,18.6"
          fill="#19A95D"
        />
        {/* Bottom-Right facet */}
        <polygon
          points="42.6,34.75 24,45.5 24,34.75 33.3,29.4"
          fill="#15844A"
        />
        {/* Bottom-Left facet */}
        <polygon
          points="24,45.5 5.4,34.75 14.7,29.4 24,34.75"
          fill="#1C9A57"
        />
        {/* Left facet */}
        <polygon
          points="5.4,34.75 5.4,13.25 14.7,18.6 14.7,29.4"
          fill="#3CC87D"
        />
        {/* Subtle inner bevel highlight */}
        <polygon
          points="24,13.25 33.3,18.6 33.3,29.4 24,34.75 14.7,29.4 14.7,18.6"
          fill="#FFFFFF"
        />
      </svg>
      <span
        className={`font-serif font-bold tracking-[-0.015em] text-[#1C7C47] leading-none whitespace-nowrap ${textSize}`}
      >
        GNS P2P
      </span>
    </div>
  );
}
