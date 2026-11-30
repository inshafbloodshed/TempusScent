import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../lib/useStore';

export default function Hero() {
  const { heroImages, slideshowEnabled } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const displayIndex = heroImages.length ? activeIndex % heroImages.length : 0;
  const activeImage = heroImages[displayIndex];

  useEffect(() => {
    if (!slideshowEnabled || heroImages.length < 2) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % heroImages.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [heroImages.length, slideshowEnabled]);

  const showImage = (index) => {
    setActiveIndex((index + heroImages.length) % heroImages.length);
  };

  return (
    /* pt-24 pushes the hero down below the floating navbar */
    <div className="w-full pt-2 pb-6 px-4 sm:px-6">
      
      {/* 
        aspect-video forces a 16:9 landscape ratio on ALL screens.
        This prevents the mobile view from zooming in too much.
      */}
      <section className="relative aspect-video w-full overflow-hidden rounded-2xl shadow-md flex items-center justify-center">
        
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={activeImage?.src}
            alt="Luxury Background" 
            className="h-full w-full object-cover object-center transition-opacity duration-500"
          />
          {/* Subtle dark overlay */}
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        {/* Image Controls */}
        {heroImages.length > 1 && (
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
            <button
              type="button"
              onClick={() => showImage(activeIndex - 1)}
              aria-label="Previous hero image"
              className="rounded-full border border-white/60 p-1.5 text-white transition-colors hover:bg-white/20 backdrop-blur-sm"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2" aria-label="Hero images">
              {heroImages.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => showImage(index)}
                  aria-label={`Show hero image ${index + 1}`}
                  aria-current={index === displayIndex ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all ${
                    index === activeIndex ? 'w-5 bg-brand-gold-light' : 'w-1.5 bg-white/70'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => showImage(activeIndex + 1)}
              aria-label="Next hero image"
              className="rounded-full border border-white/60 p-1.5 text-white transition-colors hover:bg-white/20 backdrop-blur-sm"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}