import { useEffect, useState } from 'react';
import { Heart, Image as ImageIcon, ShoppingCart, Star, X } from 'lucide-react';
import { useStore } from '../lib/useStore';
import { getDiscountedPrice } from '../lib/pricing';
import Toast from './Toast';

export default function ProductCard({ product }) {
  const { favorites, categoryDiscountPercents, toggleFavorite, addToCart } = useStore();
  const discountedPrice = getDiscountedPrice(product, categoryDiscountPercents);
  const hasCategoryDiscount = discountedPrice < Number(product.price);
  const isFavorite = favorites.includes(product.id);
  const images = Array.isArray(product.images) && product.images.length
    ? product.images
    : [product.image];
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const [toastMessage, setToastMessage] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(images[0]);
  const [zoomedImage, setZoomedImage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  useEffect(() => {
    if (!detailsOpen && !zoomedImage) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setZoomedImage('');
        setDetailsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [detailsOpen, zoomedImage]);

  const openDetails = () => {
    setActiveImage(images[0]);
    setSelectedColor('');
    setDetailsOpen(true);
  };

  const handleAddToCart = () => {
    if (colors.length && !selectedColor) return;
    addToCart(product.id, selectedColor);
    setDetailsOpen(false);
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
          <button
            type="button"
            onClick={() => setZoomedImage(images[0])}
            aria-label={`Expand image of ${product.name}`}
            className="h-full w-full"
          >
            <img
              src={images[0]}
              alt={product.name}
              className="h-full w-full rounded-lg object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
            />
          </button>
          {images.length > 1 && (
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-xs text-brand-brown">
              <ImageIcon size={13} /> {images.length}
            </span>
          )}
        </div>

        <div className="min-w-0 px-1 sm:px-2">
          <h3 className="mb-1 truncate font-semibold text-brand-brown">{product.name}</h3>
          <p className="mb-2 text-xs uppercase tracking-wider text-brand-brown/50">{product.category}</p>
          <div className="mb-2 flex items-center gap-1 text-sm text-brand-gold">
            <Star size={14} className="fill-brand-gold" />
            <span className="font-medium text-brand-brown">{product.rating}</span>
            <span className="text-gray-400">({product.reviews})</span>
          </div>
          {product.description && (
            <p className="mb-2 line-clamp-2 min-h-9 text-xs leading-5 text-brand-brown/70">
              {product.description}
            </p>
          )}
          <div className="mb-3 flex flex-wrap items-end gap-x-2 gap-y-0.5 sm:mb-4">
            <span className="text-base font-bold text-brand-brown sm:text-lg">
              Rs. {discountedPrice.toLocaleString('en-LK')}
            </span>
            {hasCategoryDiscount ? (
              <span className="mb-1 text-sm text-gray-400 line-through">
                Rs. {Number(product.price).toLocaleString('en-LK')}
              </span>
            ) : product.oldPrice && (
              <span className="mb-1 text-sm text-gray-400 line-through">
                Rs. {Number(product.oldPrice).toLocaleString('en-LK')}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={openDetails}
            className="btn-gold w-full gap-1 px-2 py-2 text-[11px] !bg-none !bg-brand-gold/10 !text-brand-gold-dark hover:!bg-brand-gold hover:!text-white sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <ShoppingCart size={14} className="shrink-0 sm:h-4 sm:w-4" /> View details
          </button>
        </div>
      </article>

      {detailsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onClick={() => setDetailsOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`product-title-${product.id}`}
            className="relative my-auto grid w-full max-w-3xl gap-5 rounded-3xl bg-white p-5 shadow-2xl sm:p-7 md:grid-cols-2"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDetailsOpen(false)}
              aria-label="Close product details"
              className="absolute right-3 top-3 z-10 rounded-full bg-white p-2 text-brand-brown shadow"
            >
              <X size={20} />
            </button>
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => setZoomedImage(activeImage)}
                aria-label={`Expand image of ${product.name}`}
                className="block h-64 w-full overflow-hidden rounded-2xl bg-brand-bg sm:h-80"
              >
                <img src={activeImage} alt={product.name} className="h-full w-full object-contain" />
              </button>
              {images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {images.map((image, index) => (
                    <button
                      type="button"
                      key={`${image}-${index}`}
                      onClick={() => setActiveImage(image)}
                      aria-label={`Show product image ${index + 1}`}
                      aria-pressed={activeImage === image}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${
                        activeImage === image ? 'border-brand-gold' : 'border-transparent'
                      }`}
                    >
                      <img src={image} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-col">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold-dark">{product.category}</p>
              <h2 id={`product-title-${product.id}`} className="mt-2 font-serif text-2xl font-bold text-brand-brown">
                {product.name}
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-brand-brown/75">
                {product.description || 'No description available.'}
              </p>
              <p className="mt-4 text-xl font-bold text-brand-brown">
                Rs. {discountedPrice.toLocaleString('en-LK')}
              </p>
              {hasCategoryDiscount && (
                <p className="mt-1 text-sm text-brand-brown/55 line-through">
                  Rs. {Number(product.price).toLocaleString('en-LK')}
                </p>
              )}
              {colors.length > 0 && (
                <fieldset className="mt-5">
                  <legend className="mb-2 text-sm font-semibold text-brand-brown">Choose a color</legend>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color) => (
                      <button
                        type="button"
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        aria-pressed={selectedColor === color}
                        className={`rounded-full border px-4 py-2 text-sm transition ${
                          selectedColor === color
                            ? 'border-brand-gold bg-brand-gold text-white'
                            : 'border-brand-gold/30 text-brand-brown hover:border-brand-gold'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={colors.length > 0 && !selectedColor}
                className="btn-gold mt-auto w-full disabled:cursor-not-allowed disabled:opacity-50 md:mt-6"
              >
                Add to cart
              </button>
            </div>
          </section>
        </div>
      )}

      {zoomedImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Expanded image of ${product.name}`}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setZoomedImage('')}
        >
          <button
            type="button"
            onClick={() => setZoomedImage('')}
            aria-label="Close expanded image"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
          >
            <X size={24} />
          </button>
          <img
            src={zoomedImage}
            alt={product.name}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}

      {toastMessage && (
        <Toast
          message={`${toastMessage} added!`}
          onClose={() => setToastMessage(null)}
        />
      )}
    </>
  );
}
