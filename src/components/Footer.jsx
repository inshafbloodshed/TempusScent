import { ShieldCheck, Truck, HeadphonesIcon, Diamond, Grid2X2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const features = [
    { icon: <ShieldCheck size={32} />, title: 'Secure', sub: 'Shopping' },
    { icon: <Truck size={32} />, title: 'Fast', sub: 'Delivery' },
    { icon: <HeadphonesIcon size={32} />, title: '24/7', sub: 'Support' },
    { icon: <Diamond size={32} />, title: 'Premium', sub: 'Quality' },
  ];

  return (
    <footer className="border-t border-white/60 bg-white/35 px-4 pt-10 pb-24 backdrop-blur-xl sm:px-6 md:py-12">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-8 flex justify-center">
          <Link
            to="/categories"
            className="glass-panel inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-brand-brown transition hover:border-brand-gold hover:text-brand-gold-dark"
          >
            <Grid2X2 size={17} />
            Categories
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {features.map((feat, idx) => (
            <div key={idx} className="glass-panel flex min-w-0 flex-col items-center rounded-2xl px-2 py-4 text-center sm:px-4 sm:py-5">
              <div className="mb-2 text-brand-gold sm:mb-3">{feat.icon}</div>
              <h4 className="text-base font-semibold text-brand-brown sm:text-lg">{feat.title}</h4>
              <p className="text-sm text-brand-brown/70">{feat.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}