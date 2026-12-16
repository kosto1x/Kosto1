import { useState } from 'react';
import { Globe, ShieldCheck, Gauge, Coins } from 'lucide-react';

export function HomeHeroBanner() {
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      title: 'Global Node Sharing Platform',
      kicker: 'GLOBAL NODE SHARE PLATFORM',
      footer: 'Connecting Global Resources · Co-Creating and Sharing the Future',
    },
    {
      title: 'Distributed Edge Network',
      kicker: 'HIGH-UPTIME RELAY INFRASTRUCTURE',
      footer: 'Low-Latency Routing · Real-Time Bandwidth Rewards',
    },
    {
      title: 'Enterprise Security Protocol',
      kicker: 'VERIFIED PEER VERIFICATION',
      footer: 'Encrypted Tunnels · Instant Daily BDT Settlement',
    },
  ];

  const current = slides[slide];

  return (
    <div className="relative rounded-[14px] overflow-hidden border border-[#E5ECE8] bg-gradient-to-br from-[#F4FAF6] via-[#E8F6EE] to-[#D8EFE2] select-none">
      {/* Architectural Glass Tower & Digital Globe SVG Backdrop */}
      <svg
        viewBox="0 0 600 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-[196px] sm:h-[224px] object-cover block"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5FBF7" />
            <stop offset="55%" stopColor="#E6F4EC" />
            <stop offset="100%" stopColor="#CEE7DA" />
          </linearGradient>
          <radialGradient id="sunGlow" cx="84%" cy="56%" r="34%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FEF3C7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="towerFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#265A64" />
            <stop offset="55%" stopColor="#357A86" />
            <stop offset="100%" stopColor="#1B4650" />
          </linearGradient>
          <linearGradient id="towerSide" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1A3E48" />
            <stop offset="100%" stopColor="#0F2A33" />
          </linearGradient>
          <linearGradient id="globeWave" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="45%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>

        <rect width="600" height="260" fill="url(#skyGrad)" />
        <rect width="600" height="260" fill="url(#sunGlow)" />

        {/* Distant Skyline Silhouettes */}
        <rect x="305" y="135" width="24" height="90" fill="#B6D6C9" fillOpacity="0.55" />
        <rect x="334" y="112" width="28" height="113" fill="#A9CEC0" fillOpacity="0.55" />
        <rect x="520" y="128" width="26" height="97" fill="#B5D6C9" fillOpacity="0.5" />
        <rect x="550" y="96" width="32" height="129" fill="#9EC6B7" fillOpacity="0.45" />

        {/* Main Corporate Glass Building */}
        <g>
          {/* Left angled facade */}
          <polygon points="354,68 418,22 418,220 354,220" fill="url(#towerSide)" />
          {/* Right main glass facade */}
          <polygon points="418,22 508,58 508,220 418,220" fill="url(#towerFront)" />

          {/* Glass curtain grid lines */}
          <g stroke="#86EFAC" strokeOpacity="0.22" strokeWidth="1">
            <line x1="418" y1="54" x2="508" y2="84" />
            <line x1="418" y1="86" x2="508" y2="110" />
            <line x1="418" y1="118" x2="508" y2="136" />
            <line x1="418" y1="150" x2="508" y2="162" />
            <line x1="418" y1="182" x2="508" y2="188" />
            <line x1="444" y1="33" x2="444" y2="220" />
            <line x1="472" y1="44" x2="472" y2="220" />
            <line x1="492" y1="52" x2="492" y2="220" />
          </g>
          <g stroke="#A7F3D0" strokeOpacity="0.16" strokeWidth="1">
            <line x1="354" y1="96" x2="418" y2="54" />
            <line x1="354" y1="124" x2="418" y2="86" />
            <line x1="354" y1="152" x2="418" y2="118" />
            <line x1="354" y1="180" x2="418" y2="150" />
            <line x1="376" y1="52" x2="376" y2="220" />
            <line x1="398" y1="37" x2="398" y2="220" />
          </g>

          {/* GNS Building Sign on Left Facade */}
          <g transform="translate(367, 74) scale(0.54) skewY(-24)">
            <polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" fill="#22C55E" />
            <polygon points="24,13 33,18.2 33,29.8 24,35 15,29.8 15,18.2" fill="#1A3E48" />
          </g>
          {/* GNS Letters on Main Facade */}
          <text
            x="430"
            y="84"
            fill="#F8FAFC"
            fontSize="24"
            fontWeight="700"
            fontFamily="sans-serif"
            transform="skewY(18)"
            opacity="0.95"
          >
            GNS
          </text>
        </g>

        {/* Bottom Green Digital Globe Horizon */}
        <path
          d="M0 226 Q300 198 600 226 L600 260 L0 260 Z"
          fill="url(#globeWave)"
        />
        <path
          d="M0 232 Q300 206 600 232"
          stroke="#86EFAC"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          fill="none"
        />
        {/* Subtle glowing digital dots along horizon */}
        <g fill="#BBF7D0" fillOpacity="0.75">
          <circle cx="95" cy="236" r="1.5" />
          <circle cx="145" cy="230" r="1.8" />
          <circle cx="215" cy="224" r="1.4" />
          <circle cx="290" cy="221" r="2" />
          <circle cx="360" cy="224" r="1.5" />
          <circle cx="430" cy="229" r="1.8" />
          <circle cx="510" cy="236" r="1.5" />
        </g>
      </svg>

      {/* Left Foreground Content Overlay */}
      <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5 pr-28 sm:pr-52">
        <div>
          <div className="inline-flex items-center gap-1.5">
            <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7 shrink-0" aria-hidden="true">
              <polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" fill="#1FB663" />
              <polygon points="24,13 33,18.2 33,29.8 24,35 15,29.8 15,18.2" fill="#FFFFFF" />
            </svg>
            <span className="font-bold text-[15px] sm:text-[17px] text-[#28A964] tracking-tight">
              GNS P2P
            </span>
          </div>

          <h2 className="mt-2 font-serif font-bold text-[13.5px] sm:text-[17px] text-[#111827] leading-tight">
            {current.title}
          </h2>
          <div className="mt-0.5 text-[7.5px] sm:text-[9px] font-medium tracking-wider text-[#4B5563] uppercase">
            — {current.kicker}
          </div>

          {/* 4 Mini Feature Icons */}
          <div className="mt-2.5 grid grid-cols-4 gap-1.5 max-w-[235px] sm:max-w-[280px]">
            {[
              { icon: Globe, label: 'Global Coverage' },
              { icon: ShieldCheck, label: 'Secure & Stable' },
              { icon: Gauge, label: 'High-Speed' },
              { icon: Coins, label: 'Shared Earnings' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="text-center">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/85 border border-[#C6EBD5] mx-auto flex items-center justify-center text-[#169C4E]">
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </div>
                  <div className="mt-0.5 text-[6.5px] sm:text-[8px] font-medium text-[#374151] leading-tight truncate">
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-[7.5px] sm:text-[9.5px] font-medium text-[#1F2937] leading-tight pb-1">
          {current.footer}
        </div>
      </div>

      {/* Bottom Carousel Dots */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
        {slides.map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Slide ${idx + 1}`}
            onClick={() => setSlide(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              slide === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/60 border border-white/80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
