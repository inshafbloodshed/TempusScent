import { ArrowRight } from 'lucide-react';

export default function PromoBanner() {
  const shopDeals = () => {
    document.getElementById('featured-products')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <section className="mx-auto mb-12 max-w-7xl px-4 py-6 sm:mb-16 sm:px-6 sm:py-8">
      <div className="relative flex min-h-[280px] items-center overflow-hidden rounded-[2rem] border border-white/30 bg-brand-brown shadow-2xl sm:min-h-[300px]">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=1200&h=400" 
            alt="Promo" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-brown via-brand-brown/80 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-xl p-5 sm:p-10 md:p-16">
          <h2 className="mb-4 text-2xl font-serif leading-tight text-white sm:text-4xl md:text-5xl">
            Up to <span className="text-gold-gradient italic font-bold">30% OFF</span><br/>
            on Selected Collections
          </h2>
          <p className="text-gray-300 mb-8 font-light">Exclusive luxury pieces for a limited time.</p>
          <button
            type="button"
            onClick={shopDeals}
            className="btn-gold border border-brand-gold bg-transparent text-white transition-colors hover:bg-brand-gold"
          >
            Shop the Deals <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}