import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../lib/useStore';
import { isEligibleGiftPerfume } from '../lib/perfumeGift';
import { getWhatsAppOrderUrl, openWhatsAppOrder } from '../lib/whatsappOrder';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString('en-LK')}`;

export default function PerfumeGift() {
  const { cart, products, placeOrder, checkPromoEligibility } = useStore();
  const { state } = useLocation();
  const checkout = state?.checkout;
  const [selectedPerfumeId, setSelectedPerfumeId] = useState('');
  const [order, setOrder] = useState(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [error, setError] = useState('');
  const eligiblePerfumes = products.filter(isEligibleGiftPerfume);
  const selectedPerfume = eligiblePerfumes.find((product) => product.id === selectedPerfumeId);
  const customerIsEligible = checkout && checkPromoEligibility(checkout.mobile);
  const cartItems = cart
    .map((item) => ({ ...item, product: products.find((product) => product.id === item.productId) }))
    .filter((item) => item.product);
  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  const discount = subtotal * 0.2;

  const handleConfirmOrder = (perfumeId = selectedPerfumeId) => {
    setError('');
    const perfume = eligiblePerfumes.find((product) => product.id === perfumeId);
    if (!perfume) {
      setError('Choose a perfume to continue.');
      return;
    }

    const confirmedOrder = placeOrder(checkout, { giftProductId: perfume.id });
    if (!confirmedOrder) {
      setError('Your order could not be saved. Your cart or gift eligibility may have changed; please return to your cart and try again.');
      return;
    }

    setOrder(confirmedOrder);
    const url = getWhatsAppOrderUrl(confirmedOrder);
    setWhatsAppUrl(url);
    openWhatsAppOrder(url);
  };

  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10 md:py-14 lg:px-8">
        {order ? (
          <section role="status" className="mx-auto max-w-2xl rounded-3xl border border-emerald-200/80 bg-emerald-50/75 p-5 text-emerald-950 shadow-sm backdrop-blur-xl sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">Order confirmed</p>
            <h1 className="mt-2 font-serif text-3xl font-bold">Thank you, {order.customer.name}.</h1>
            <p className="mt-3 text-sm">Order reference: <strong>{order.id.slice(0, 8).toUpperCase()}</strong></p>
            <ul className="mt-4 divide-y divide-emerald-200 rounded-lg bg-white/70 px-4">
              {order.items.map((item, index) => (
                <li key={`${item.productId}-${index}`} className="flex justify-between gap-4 py-3 text-sm">
                  <span>{item.name}{item.selectedColor ? ` (${item.selectedColor})` : ''} × {item.quantity}{item.isGift ? ' (Free gift)' : ''}</span>
                  <span>{item.isGift ? 'Free' : formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1 text-sm">
              <p>Subtotal: <strong>{formatPrice(order.subtotal)}</strong></p>
              <p>First-order discount (20%): <strong>-{formatPrice(order.discountAmount)}</strong></p>
              <p className="text-base">Order total: <strong>{formatPrice(order.total)}</strong></p>
            </div>
            <a
              href={whatsAppUrl || getWhatsAppOrderUrl(order)}
              className="btn-gold mt-4 w-fit"
            >
              Send order to admin on WhatsApp
            </a>
            <Link to="/" className="btn-gold mt-6 w-fit">Continue shopping</Link>
          </section>
        ) : !customerIsEligible ? (
          <section className="glass-panel mx-auto max-w-2xl p-5 text-center sm:p-8">
            <h1 className="font-serif text-3xl font-bold text-brand-brown">Perfume gift selection</h1>
            <p className="mt-3 text-brand-brown/70">
              Start checkout with a first-time customer mobile number to choose your free perfume.
            </p>
            <Link to="/cart" className="btn-gold mx-auto mt-6 w-fit">Return to cart</Link>
          </section>
        ) : (
          <>
            <div role="status" className="glass-panel mb-7 p-4 text-brand-brown sm:p-5">
              <p className="font-serif text-2xl font-bold">Get your first-order gift!</p>
              <p className="mt-1 text-sm">Choose one free perfume and get 20% off the products in your order.</p>
            </div>
            <h1 className="font-serif text-3xl font-bold text-brand-brown md:text-4xl">Choose your free perfume</h1>
            <p className="mt-2 text-sm text-brand-brown/70">
              Select one perfume priced above Rs. 300 and below Rs. 700, then confirm to place your cart and gift together.
            </p>

            <section className="glass-panel mt-6 p-4 sm:p-5">
              <h2 className="font-serif text-xl font-bold text-brand-brown">Your order</h2>
              <ul className="mt-3 divide-y divide-brand-gold/15">
                {cartItems.map(({ product, quantity, selectedColor = '' }) => (
                  <li key={`${product.id}-${selectedColor}`} className="flex justify-between gap-4 py-2 text-sm">
                    <span>{product.name}{selectedColor ? ` (${selectedColor})` : ''} × {quantity}</span>
                    <span>{formatPrice(Number(product.price) * quantity)}</span>
                  </li>
                ))}
                {selectedPerfume && (
                  <li className="flex justify-between gap-4 py-2 text-sm text-brand-gold-dark">
                    <span>{selectedPerfume.name} × 1 (Free gift)</span>
                    <span>Free</span>
                  </li>
                )}
              </ul>
              <div className="mt-3 space-y-1 border-t border-brand-gold/20 pt-3 text-sm">
                <p className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></p>
                <p className="flex justify-between text-emerald-700"><span>First-order discount (20%)</span><span>-{formatPrice(discount)}</span></p>
                <p className="flex justify-between text-base font-bold"><span>Total after discount</span><span>{formatPrice(subtotal - discount)}</span></p>
              </div>
            </section>

            {error && (
              <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </p>
            )}

            {eligiblePerfumes.length === 0 ? (
              <p className="mt-8 rounded-2xl border border-brand-gold/20 bg-white/60 px-6 py-12 text-center text-brand-brown/70">
                No catalog perfumes currently match this range. Add a perfume priced above Rs. 300 and below Rs. 700 to make it available as a gift.
              </p>
            ) : (
              <>
                <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                  {eligiblePerfumes.map((perfume) => (
                    <article
                      key={perfume.id}
                      className={`glass-panel min-w-0 rounded-2xl p-3 transition sm:p-4 ${
                        selectedPerfumeId === perfume.id
                          ? 'border-brand-gold ring-2 ring-brand-gold/30'
                          : 'border-brand-gold/20 hover:border-brand-gold/60'
                      }`}
                    >
                      <img src={perfume.image} alt={perfume.name} className="aspect-[4/3] w-full rounded-2xl object-cover sm:aspect-[3/4]" />
                      <span className="mt-4 block font-semibold text-brand-brown">{perfume.name}</span>
                      <span className="mt-1 block text-sm text-brand-brown/60">{formatPrice(perfume.price)} · Free</span>
                      <button
                        type="button"
                        onClick={() => setSelectedPerfumeId(perfume.id)}
                        aria-pressed={selectedPerfumeId === perfume.id}
                        className="btn-gold mt-4 w-full py-2.5 text-sm"
                      >
                        {selectedPerfumeId === perfume.id ? 'Gift selected' : 'Choose this gift'}
                      </button>
                    </article>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleConfirmOrder()}
                  disabled={!selectedPerfume || cartItems.length === 0}
                  className="btn-gold mt-8 w-full disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto sm:w-auto"
                >
                  Confirm order with selected gift
                </button>
              </>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
