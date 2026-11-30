import { useState } from 'react';
import { Heart, ShoppingCart, Star, X } from 'lucide-react';
import { useStore } from '../lib/useStore';
import Toast from './Toast';

export default function ProductCard({ product }) {
  const { favorites, toggleFavorite, addToCart } = useStore();
  const isFavorite = favorites.includes(product.id);
  const [toastMessage, setToastMessage] = useState(null);
  const [isImageOpen, setIsImageOpen] = useState(false); // Added state for popup

  const handleAddToCart = () => {
    addToCart(product.id);
    setToastMessage(product.name);
  };

  return (
    <>
      <article className="glass-card group min-w-0 p-2 transition-transform duration-300 hover:-translate-y-1 sm:p-4 sm:hover:-translate-y-2">
        <div className="relative mb-3 flex h-36 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-brand-bg to-gray-100 p-2 sm:mb-4 sm:h-64 sm:p-4">
          {product.tag && (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-white">
              {product.tag}
            </span>
          )}
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
            aria-pressed={isFavorite}
            className={`absolute right-3 top-3 z-10 transition-colors ${
              isFavorite ? 'text-red-500' : 'text-brand-brown/50 hover:text-red-500'
            }`}
          >
            <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
          
          {/* Added onClick to open popup */}
          <img
            src={product.image}
            alt={product.name}
            onClick={() => setIsImageOpen(true)}
            className="h-full w-full cursor-zoom-in rounded-lg object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
          />
        </div>

        <div className="min-w-0 px-1 sm:px-2">
          <h3 className="mb-1 truncate font-semibold text-brand-brown">{product.name}</h3>
          <p className="mb-2 text-xs uppercase tracking-wider text-brand-brown/50">{product.category}</p>
          <div className="mb-2 flex items-center gap-1 text-sm text-brand-gold">
            <Star size={14} className="fill-brand-gold" />
            <span className="font-medium text-brand-brown">{product.rating}</span>
            <span className="text-gray-400">({product.reviews})</span>
          </div>
          <div className="mb-3 flex flex-wrap items-end gap-x-2 gap-y-0.5 sm:mb-4">
            <span className="text-base font-bold text-brand-brown sm:text-lg">
              Rs. {Number(product.price).toLocaleString('en-LK')}
            </span>
            {product.oldPrice && (
              <span className="mb-1 text-sm text-gray-400 line-through">
                Rs. {Number(product.oldPrice).toLocaleString('en-LK')}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="btn-gold w-full gap-1 px-2 py-2 text-[11px] !bg-none !bg-brand-gold/10 !text-brand-gold-dark hover:!bg-brand-gold hover:!text-white sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <ShoppingCart size={14} className="shrink-0 sm:h-4 sm:w-4" /> Add to Cart
          </button>
        </div>
      </article>

      {/* Full Screen Image Popup (Lightbox) - ADDED HERE */}
      {isImageOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm transition-opacity"
          onClick={() => setIsImageOpen(false)}
        >
          <div 
            className="relative max-h-[90vh] max-w-4xl animate-slide-in overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsImageOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-white backdrop-blur-md transition hover:bg-black/80"
              aria-label="Close image"
            >
              <X size={24} />
            </button>
            <img
              src={product.image}
              alt={product.name}
              className="h-full max-h-[85vh] w-auto object-contain"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-20 text-white">
              <h2 className="text-xl font-bold">{product.name}</h2>
              <p className="text-brand-gold-light font-bold text-lg mt-1">Rs. {Number(product.price).toLocaleString('en-LK')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Render Toast Notification */}
      {toastMessage && (
        <Toast 
          message={`${toastMessage} added!`} 
          onClose={() => setToastMessage(null)} 
        />
      )}
    </>
  );
}