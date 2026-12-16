import { useEffect, useRef, useState } from 'react';

const BANNERS = [
  {
    src: './assets/aistudio/home-banner-59b2eb54ee5ff544_0eaa01b6.png',
    alt: 'GNS P2P Global Node Sharing Platform',
  },
  {
    src: './assets/aistudio/home-banner-edc4414f6d90e5ca_361c8a69.png',
    alt: 'GNS P2P 2026 Network Infrastructure Development',
  },
  {
    src: './assets/aistudio/home-banner-be257622b216bb2b_c3febd8b.jpg',
    alt: 'GNS P2P Global Interconnected Earth Network',
  },
];

export function HomeHeroBanner() {
  const [slide, setSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlide((prev) => (prev + 1) % BANNERS.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, []);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 36) {
      if (diff > 0) {
        setSlide((prev) => (prev + 1) % BANNERS.length);
      } else {
        setSlide((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);
      }
    }
    touchStartX.current = null;
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative rounded-[14px] overflow-hidden border border-[#E2ECE6] bg-[#0B1D14] shadow-[0_2px_10px_rgba(0,0,0,0.04)] select-none"
    >
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${slide * 100}%)` }}
      >
        {BANNERS.map((banner) => (
          <div key={banner.src} className="w-full shrink-0 aspect-[16/9] bg-[#0F241A]">
            <img
              src={banner.src}
              alt={banner.alt}
              draggable={false}
              className="w-full h-full object-cover block"
            />
          </div>
        ))}
      </div>

      {/* Bottom Carousel Dots */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 px-2 py-1 rounded-full bg-black/20 backdrop-blur-[2px]">
        {BANNERS.map((banner, idx) => (
          <button
            key={banner.src}
            type="button"
            aria-label={`Banner ${idx + 1}`}
            onClick={() => setSlide(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              slide === idx
                ? 'w-4 bg-white'
                : 'w-1.5 bg-white/60 hover:bg-white/85'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
