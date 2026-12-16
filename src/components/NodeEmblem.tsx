interface NodeEmblemProps {
  running: boolean;
}

export function NodeEmblem({ running }: NodeEmblemProps) {
  return (
    <div className="relative w-[76px] h-[76px] flex items-center justify-center select-none">
      <svg
        viewBox="0 0 88 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${running ? 'animate-[spin_8s_linear_infinite]' : ''}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="nodeGlowBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.28" />
            <stop offset="70%" stopColor="#86EFAC" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="44" cy="44" r="42" fill="url(#nodeGlowBg)" />
        {/* Outer segmented tech arcs */}
        <circle
          cx="44"
          cy="44"
          r="35"
          stroke="#A7F3D0"
          strokeWidth="4"
          strokeDasharray="18 7 10 6"
          strokeLinecap="round"
        />
        <circle
          cx="44"
          cy="44"
          r="27"
          stroke="#22C55E"
          strokeOpacity="0.65"
          strokeWidth="3.5"
          strokeDasharray="24 9 14 8"
          strokeLinecap="round"
        />
      </svg>

      {/* Static center checkmark badge */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-9 h-9 absolute"
        aria-hidden="true"
      >
        <circle
          cx="20"
          cy="20"
          r="15"
          fill="#FFFFFF"
          stroke="#1AB159"
          strokeWidth="2.5"
        />
        <path
          d="M14 20.5L18.2 24.5L26.5 16"
          stroke="#1AB159"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
