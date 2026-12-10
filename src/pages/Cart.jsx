import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useStore } from '../lib/useStore';
import { getWhatsAppOrderUrl } from '../lib/whatsappOrder';
import { getDiscountedPrice } from '../lib/pricing';

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString('en-LK')}`;

export default function Cart() {
  const { cart, products, categoryDiscountPercents, updateCartQuantity, removeFromCart, placeOrder } = useStore();
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [whatsAppPopupBlocked, setWhatsAppPopupBlocked] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cartItems = cart
    .map((item) => ({ ...item, product: products.find((product) => product.id === item.productId) }))
    .filter((item) => item.product);
    
  const total = cartItems.reduce((sum, item) => sum + getDiscountedPrice(item.product, categoryDiscountPercents) * item.quantity, 0);

  const handlePlaceOrder = (event) => {
    event.preventDefault();
    setOrderError('');

    const form = event.currentTarget;
    const nameField = form.elements.namedItem('customerName');
    const mobileField = form.elements.namedItem('mobile');
    const addressField = form.elements.namedItem('address');
    
    const name = nameField.value.trim();
    const mobile = mobileField.value.trim();
    const address = addressField.value.trim();

    nameField.setCustomValidity(name ? '' : 'Enter your name.');
    addressField.setCustomValidity(address ? '' : 'Enter your delivery address.');
    const mobileDigits = mobile.replace(/\D/g, '');
    mobileField.setCustomValidity(
      mobileDigits.length >= 7 && mobileDigits.length <= 15
        ? ''
        : 'Enter a valid mobile number with 7 to 15 digits.',
    );

    if (!form.reportValidity()) return;

    const whatsAppWindow = window.open('about:blank', '_blank');
    if (whatsAppWindow) whatsAppWindow.opener = null;
    finalizeOrder({ name, mobile, address }, whatsAppWindow);
  };

  const finalizeOrder = async (customerData, whatsAppWindow) => {
    setIsSubmitting(true)
    try {
      const order = await placeOrder(customerData)
      if (!order) {
        whatsAppWindow?.close()
        setOrderError('Your order could not be saved. Check your cart and browser storage, then try again.')
        return
      }

      setOrderConfirmation(order)
      const url = getWhatsAppOrderUrl(order)
      setWhatsAppUrl(url)
      if (whatsAppWindow) {
        whatsAppWindow.location.replace(url)
      } else {
        setWhatsAppPopupBlocked(true)
      }
    } catch (error) {
      whatsAppWindow?.close()
      console.error('Order could not be saved:', error)
      setOrderError(error instanceof Error ? error.message : 'Your order could not be saved. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />
      
      <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10 md:py-14 lg:px-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">Your selection</p>
        <h1 className="mb-8 font-serif text-3xl font-bold text-brand-brown md:text-4xl">Shopping cart</h1>

        {orderConfirmation && (
          <section role="status" className="mb-8 rounded-3xl border border-emerald-200/80 bg-emerald-50/75 p-5 text-emerald-950 shadow-sm backdrop-blur-xl sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">Order confirmed</p>
            <h2 className="mt-2 font-serif text-2xl font-bold">Thank you, {orderConfirmation.customer.name}.</h2>
            <p className="mt-2 text-sm">Order reference: <span className="font-semibold">{orderConfirmation.id.slice(0, 8).toUpperCase()}</span></p>
            <p className="mt-1 text-sm">Total: <span className="font-semibold">{formatPrice(orderConfirmation.total)}</span></p>
            {whatsAppPopupBlocked && (
              <a
                href={whatsAppUrl || getWhatsAppOrderUrl(orderConfirmation)}
                className="btn-gold mt-4 w-fit"
                target="_blank"
                rel="noreferrer"
              >
                Continue to WhatsApp
              </a>
            )}
            <Link
              to={`/order/${orderConfirmation.accessToken}`}
              className="mt-4 inline-flex w-fit items-center rounded-full border border-brand-gold/40 px-5 py-3 font-semibold text-brand-brown transition hover:bg-brand-gold/10"
            >
              View order details
            </Link>
          </section>
        )}

        {cartItems.length === 0 ? (
          <div className="glass-panel px-5 py-12 text-center sm:px-6 sm:py-14">
            <ShoppingBag className="mx-auto text-brand-gold" size={34} />
            <h2 className="mt-4 font-serif text-xl font-semibold">Your cart is empty</h2>
            <p className="mt-2 text-sm text-brand-brown/70">Add something you love and it will appear here.</p>
            <Link to="/" className="btn-gold mx-auto mt-6 w-fit">Continue shopping</Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)]">
            <section className="glass-panel min-w-0 p-4 sm:p-7">
              <h2 className="mb-5 font-serif text-xl font-bold">Cart items <span className="font-sans text-sm font-medium text-brand-brown/60">({cartItems.length})</span></h2>
              <ul className="divide-y divide-brand-gold/15">
                {cartItems.map(({ product, quantity, selectedColor = '' }) => (
                  <li key={`${product.id}-${selectedColor}`} className="flex min-w-0 gap-3 py-5 first:pt-0 last:pb-0 sm:gap-4">
                    <img src={product.images?.[0] ?? product.image} alt={product.name} className="h-20 w-20 shrink-0 rounded-2xl bg-brand-bg object-cover sm:h-28 sm:w-28" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-brand-brown">{product.name}</p>
                      <p className="mt-1 text-xs uppercase tracking-wider text-brand-brown/50">{product.category}</p>
                      {selectedColor && <p className="mt-1 text-sm text-brand-brown/70">Color: {selectedColor}</p>}
                      <p className="mt-2 font-bold">{formatPrice(getDiscountedPrice(product, categoryDiscountPercents))}</p>
                      {getDiscountedPrice(product, categoryDiscountPercents) < Number(product.price) && (
                        <p className="text-sm text-brand-brown/50 line-through">{formatPrice(product.price)}</p>
                      )}
                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center rounded-full border border-brand-gold/30">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity - 1, selectedColor)}
                            aria-label={`Decrease ${product.name}${selectedColor ? ` in ${selectedColor}` : ''} quantity`}
                            className="rounded-l-full p-2 hover:bg-brand-gold/10"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="min-w-8 text-center text-sm" aria-label={`Quantity ${quantity}`}>{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity + 1, selectedColor)}
                            aria-label={`Increase ${product.name}${selectedColor ? ` in ${selectedColor}` : ''} quantity`}
                            className="rounded-r-full p-2 hover:bg-brand-gold/10"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id, selectedColor)}
                          aria-label={`Remove ${product.name}${selectedColor ? ` in ${selectedColor}` : ''} from cart`}
                          className="p-2 text-red-700 transition hover:text-red-900"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                    <p className="hidden shrink-0 font-semibold sm:block">{formatPrice(getDiscountedPrice(product, categoryDiscountPercents) * quantity)}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="glass-panel min-w-0 p-4 sm:p-7">
              <h2 className="font-serif text-xl font-bold">Delivery details</h2>
              <p className="mt-1 text-sm text-brand-brown/65">All fields are required to place your order.</p>

              {orderError && (
                <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                  {orderError}
                </p>
              )}

              <form onSubmit={handlePlaceOrder} className="mt-5 space-y-4">
                <label className="block text-sm font-medium">
                  Customer name <span aria-hidden="true" className="text-red-700">*</span>
                  <input
                    name="customerName"
                    type="text"
                    autoComplete="name"
                    required
                    onInput={(event) => event.currentTarget.setCustomValidity('')}
                    className="mt-1.5 w-full rounded-xl border border-brand-gold/25 bg-white px-4 py-3 outline-none transition focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Mobile number <span aria-hidden="true" className="text-red-700">*</span>
                  <input
                    name="mobile"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                    placeholder="e.g. 077 123 4567"
                    onInput={(event) => event.currentTarget.setCustomValidity('')}
                    className="mt-1.5 w-full rounded-xl border border-brand-gold/25 bg-white px-4 py-3 outline-none transition focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Delivery address <span aria-hidden="true" className="text-red-700">*</span>
                  <textarea
                    name="address"
                    autoComplete="street-address"
                    rows="3"
                    required
                    onInput={(event) => event.currentTarget.setCustomValidity('')}
                    className="mt-1.5 w-full resize-y rounded-xl border border-brand-gold/25 bg-white px-4 py-3 outline-none transition focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                  />
                </label>

                <div className="border-t border-brand-gold/20 pt-4">
                  <div className="flex items-center justify-between text-base font-semibold">
                    <span>Order total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <p className="mt-1 text-xs text-brand-brown/60">Delivery fees, if any, will be confirmed by the store.</p>
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-gold w-full disabled:cursor-not-allowed disabled:opacity-60">
                  {isSubmitting ? 'Saving order…' : 'Confirm order'}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}