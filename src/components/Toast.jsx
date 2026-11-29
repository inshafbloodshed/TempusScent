import { useEffect } from 'react';
import { CheckCircle, X } from 'lucide-react';

export default function Toast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000); // Auto-close after 3 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-x-4 bottom-20 z-[100] flex items-center gap-3 rounded-xl border border-brand-gold/30 bg-white/95 p-4 shadow-[0_10px_40px_rgba(0,0,0,0.1)] backdrop-blur-md animate-slide-in sm:inset-x-auto sm:bottom-6 sm:right-6">
      <CheckCircle className="text-green-600" size={24} />
      <div>
        <p className="font-semibold text-brand-brown">Added to Cart!</p>
        <p className="text-sm text-brand-brown/70">{message}</p>
      </div>
      <button onClick={onClose} className="ml-4 text-brand-brown/40 hover:text-brand-brown transition-colors">
        <X size={18} />
      </button>
    </div>
  );
}