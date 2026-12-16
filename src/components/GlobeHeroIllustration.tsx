export function GlobeHeroIllustration() {
  return (
    <div className="w-full flex justify-center my-3 select-none pointer-events-none">
      <svg
        viewBox="0 0 320 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[248px] sm:w-[264px] h-auto"
        aria-hidden="true"
      >
        <defs>
          {/* Ambient soft green aura behind globe */}
          <radialGradient id="gnsAura" cx="50%" cy="38%" r="44%">
            <stop offset="0%" stopColor="#86EFAC" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#A7F3D0" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          {/* 3D Globe Body Gradient */}
          <radialGradient id="gnsGlobeBody" cx="38%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#BBF7D0" />
            <stop offset="28%" stopColor="#4ADE80" />
            <stop offset="68%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#16A34A" />
          </radialGradient>

          {/* Globe Specular Highlight */}
          <radialGradient id="gnsGlobeSpec" cx="34%" cy="24%" r="36%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          {/* Continents translucent luminous tint */}
          <linearGradient id="gnsContinent" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0FDF4" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#A7F3D0" stopOpacity="0.82" />
          </linearGradient>

          {/* Pedestal Top Glow */}
          <radialGradient id="gnsPedestalCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#86EFAC" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#DCFCE7" stopOpacity="0" />
          </radialGradient>

          {/* Pedestal Bevel Gradients */}
          <linearGradient id="gnsPadTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F0FDF4" />
            <stop offset="100%" stopColor="#DCFCE7" />
          </linearGradient>
          <linearGradient id="gnsPadSide" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E6F9EE" />
            <stop offset="50%" stopColor="#C8F2DA" />
            <stop offset="100%" stopColor="#B4EBD0" />
          </linearGradient>
          <linearGradient id="gnsPadLower" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DCFCE7" />
            <stop offset="50%" stopColor="#B8EED1" />
            <stop offset="100%" stopColor="#9FE4C2" />
          </linearGradient>

          {/* Orbital Node 3D Sphere */}
          <radialGradient id="gnsNode" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#BBF7D0" />
            <stop offset="45%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#15803D" />
          </radialGradient>

          <clipPath id="gnsGlobeClip">
            <circle cx="160" cy="96" r="56" />
          </clipPath>

          <filter id="gnsSoftShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Background Glow */}
        <circle cx="160" cy="96" r="106" fill="url(#gnsAura)" />

        {/* Ground Shadow beneath lower pedestal */}
        <path
          d="M160 238 L244 202 C252 198 252 192 244 188 L160 152 L76 188 C68 192 68 198 76 202 Z"
          fill="#16A34A"
          fillOpacity="0.10"
          filter="url(#gnsSoftShadow)"
        />

        {/* Lower Isometric Pedestal Tier */}
        <g>
          {/* Side thickness */}
          <path
            d="M72 186 L160 226 L248 186 L248 198 C248 201 245 204 240 206 L167 239 C162 241 158 241 153 239 L80 206 C75 204 72 201 72 198 Z"
            fill="url(#gnsPadLower)"
          />
          {/* Top surface */}
          <path
            d="M153 149 C158 147 162 147 167 149 L242 182 C249 185 249 191 242 194 L167 227 C162 229 158 229 153 227 L78 194 C71 191 71 185 78 182 Z"
            fill="url(#gnsPadTop)"
            stroke="#D1FAE5"
            strokeWidth="1"
          />
        </g>

        {/* Upper Isometric Pedestal Tier */}
        <g>
          {/* Side thickness */}
          <path
            d="M92 171 L160 202 L228 171 L228 182 C228 185 225 188 221 190 L166 214 C162 216 158 216 154 214 L99 190 C95 188 92 185 92 182 Z"
            fill="url(#gnsPadSide)"
          />
          {/* Top surface */}
          <path
            d="M154 140 C158 138 162 138 166 140 L223 166 C229 169 229 174 223 177 L166 203 C162 205 158 205 154 203 L97 177 C91 174 91 169 97 166 Z"
            fill="url(#gnsPadTop)"
            stroke="#CCFBF1"
            strokeWidth="1"
          />
          {/* Inner Recessed Luminous Well */}
          <path
            d="M156 153 C159 152 161 152 164 153 L194 167 C198 169 198 173 194 175 L164 188 C161 189 159 189 156 188 L126 175 C122 173 122 169 126 167 Z"
            fill="url(#gnsPedestalCore)"
          />
          <ellipse cx="160" cy="171" rx="28" ry="12" fill="#22C55E" fillOpacity="0.22" />
          {/* Tiny corner specular dots */}
          <circle cx="160" cy="194" r="1.8" fill="#FFFFFF" fillOpacity="0.9" />
          <circle cx="115" cy="173" r="1.5" fill="#4ADE80" fillOpacity="0.65" />
          <circle cx="205" cy="173" r="1.5" fill="#4ADE80" fillOpacity="0.65" />
        </g>

        {/* Back Half of Orbital Rings (behind globe) */}
        <g transform="rotate(-14 160 98)">
          <path
            d="M 52 98 A 108 29 0 0 1 268 98"
            stroke="#4ADE80"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            fill="none"
          />
        </g>
        <g transform="rotate(20 160 100)">
          <path
            d="M 62 100 A 98 27 0 0 1 258 100"
            stroke="#34D399"
            strokeOpacity="0.4"
            strokeWidth="1.4"
            fill="none"
          />
        </g>

        {/* Back Small Orbiting Spheres */}
        <circle cx="114" cy="70" r="3.5" fill="#86EFAC" fillOpacity="0.8" />
        <circle cx="215" cy="118" r="3.2" fill="#A7F3D0" fillOpacity="0.85" />

        {/* 3D Green Globe */}
        <g>
          {/* Soft green halo right around sphere */}
          <circle cx="160" cy="96" r="61" fill="#4ADE80" fillOpacity="0.18" />
          <circle cx="160" cy="96" r="56" fill="url(#gnsGlobeBody)" />

          {/* Continents clipped to sphere */}
          <g clipPath="url(#gnsGlobeClip)">
            {/* North/South America-like west landmass */}
            <path
              d="M112 58 C122 54 134 59 138 68 C140 75 133 82 128 86 C125 90 128 96 135 101 C141 106 138 118 131 126 C125 133 118 130 116 121 C114 112 118 102 112 94 C106 86 104 68 112 58 Z"
              fill="url(#gnsContinent)"
            />
            {/* Europe / Africa / Eurasia landmass */}
            <path
              d="M156 46 C171 42 192 48 205 60 C215 70 218 85 208 92 C200 97 192 91 187 95 C182 99 189 109 184 120 C179 131 168 138 161 131 C156 125 161 114 156 105 C151 96 144 90 148 79 C151 70 158 67 154 58 C151 52 151 48 156 46 Z"
              fill="url(#gnsContinent)"
            />
            {/* Small island */}
            <path
              d="M196 108 C201 106 207 110 205 117 C203 122 195 121 194 115 Z"
              fill="url(#gnsContinent)"
            />
            {/* Bottom rim shadow */}
            <circle
              cx="160"
              cy="96"
              r="56"
              fill="none"
              stroke="#15803D"
              strokeOpacity="0.22"
              strokeWidth="6"
            />
          </g>

          {/* Glossy Highlight */}
          <circle cx="160" cy="96" r="56" fill="url(#gnsGlobeSpec)" />
        </g>

        {/* Front Half of Orbital Rings (in front of globe) */}
        <g transform="rotate(-14 160 98)">
          <path
            d="M 52 98 A 108 29 0 0 0 268 98"
            stroke="#16A34A"
            strokeOpacity="0.72"
            strokeWidth="1.8"
            fill="none"
          />
        </g>
        <g transform="rotate(20 160 100)">
          <path
            d="M 62 100 A 98 27 0 0 0 258 100"
            stroke="#22C55E"
            strokeOpacity="0.7"
            strokeWidth="1.6"
            fill="none"
          />
        </g>

        {/* Front Orbiting Nodes */}
        <circle cx="62" cy="117" r="5.5" fill="url(#gnsNode)" />
        <circle cx="60.5" cy="115.5" r="1.6" fill="#FFFFFF" fillOpacity="0.75" />

        <circle cx="90" cy="79" r="3.6" fill="url(#gnsNode)" />
        <circle cx="247" cy="98" r="4.2" fill="url(#gnsNode)" />
        <circle cx="246" cy="96.8" r="1.2" fill="#FFFFFF" fillOpacity="0.75" />

        {/* Subtle ambient floating particles */}
        <circle cx="104" cy="144" r="3" fill="#BBF7D0" />
        <circle cx="216" cy="141" r="2.6" fill="#86EFAC" />
      </svg>
    </div>
  );
}
