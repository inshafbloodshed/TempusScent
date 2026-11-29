import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../lib/useStore';

export default function Hero({ onExploreCollection }) {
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
    /* -mt-24 pulls the hero up behind the navbar. pt-40 pushes the text down below the navbar */
    <section className="relative -mt-24 flex min-h-[60vh] w-full items-start overflow-hidden pt-36 pb-16 sm:min-h-[70vh] sm:pt-40 sm:pb-20">
      
      {/* Background Image with Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={activeImage?.src}
          alt="Luxury Background" 
          className="w-full h-full object-cover object-center transition-opacity duration-500"
        />
        {/* Darker overlay at the top to ensure the glass navbar and white text are highly visible */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent"></div>
      </div>

      {/* Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex max-w-2xl flex-col items-start text-left">
          
          <div className="flex items-center gap-4 mb-4">
            <span className="h-[1px] w-12 bg-brand-gold"></span>
            <span className="tracking-[0.3em] text-sm text-brand-gold uppercase font-medium">Timeless Elegance</span>
          </div>
          
          <h1 className="mb-3 text-4xl font-serif font-bold leading-tight text-white drop-shadow-lg sm:text-5xl md:text-7xl">
            <span className="italic text-brand-gold-light">Tempus Scent</span>
          </h1>
          
          <h2 className="mb-5 text-xl font-serif text-white/90 drop-shadow-md sm:text-2xl md:text-4xl">
            Watches & Perfumes
          </h2>
          
          <p className="mb-8 max-w-lg text-sm font-light leading-relaxed text-gray-200 drop-shadow sm:text-base md:text-lg">
            More Than a Purchase... A Lifestyle. Discover our exclusive collection of luxury timepieces and signature fragrances.
          </p>
          
          <button
            type="button"
            onClick={onExploreCollection}
            className="btn-gold px-6 text-base shadow-xl shadow-black/30 sm:px-8 sm:text-lg"
          >
            Explore Collection <ArrowRight size={20} />
          </button>
        </div>
      </div>

      {/* Image Controls (Arrows & Dots) */}
      {heroImages.length > 1 && (
        <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3 md:right-12">
          <button
            type="button"
            onClick={() => showImage(activeIndex - 1)}
            aria-label="Previous hero image"
            className="rounded-full border border-white/60 p-2 text-white transition-colors hover:bg-white/20 backdrop-blur-sm"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-2" aria-label="Hero images">
            {heroImages.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => showImage(index)}
                aria-label={`Show hero image ${index + 1}`}
                aria-current={index === displayIndex ? 'true' : undefined}
                className={`h-2 rounded-full transition-all ${
                  index === activeIndex ? 'w-6 bg-brand-gold-light' : 'w-2 bg-white/70'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => showImage(activeIndex + 1)}
            aria-label="Next hero image"
            className="rounded-full border border-white/60 p-2 text-white transition-colors hover:bg-white/20 backdrop-blur-sm"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </section>
  );
}