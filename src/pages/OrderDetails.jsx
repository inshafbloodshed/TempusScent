import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, User, MapPin, Phone, CheckCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchOrderById } from '../lib/catalogRepository';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadOrder() {
      try {
        if (!id) throw new Error('Missing order ID');
        const data = await fetchOrderById(id);
        if (active) setOrder(data);
      } catch (error) {
        console.error('Order loading failed:', error);
        if (active) setOrder(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrder();
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-gold"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-2xl font-serif font-bold text-brand-brown mb-4">Order Not Found</h1>
          <p className="text-brand-brown/70 mb-6">We couldn't retrieve your order. Please contact the store.</p>
          <Link to="/" className="btn-gold">Return to Store</Link>
        </div>
        <Footer />
      </div>
    );
  }

  // Safely extract data
  const customer = order.customer ?? {};
  const items = Array.isArray(order.items) ? order.items : [];
  const orderId = String(order.id ?? id ?? 'UNKNOWN');

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-brand-brown/60 hover:text-brand-gold mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Store
        </Link>

        <div className="glass-panel overflow-hidden rounded-3xl border border-brand-gold/20 bg-white/70 shadow-xl">
          
          <div className="bg-brand-brown p-6 sm:p-8 text-white text-center">
            <CheckCircle size={48} className="mx-auto mb-4 text-brand-gold-light" />
            <h1 className="text-3xl font-serif font-bold mb-2">Order Confirmed</h1>
            <p className="text-white/70">Thank you for shopping with Tempus Scent!</p>
            <p className="mt-2 text-sm font-mono bg-white/10 inline-block px-3 py-1 rounded-full">
              Ref: {orderId.slice(0, 8).toUpperCase()}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            
            <section>
              <h2 className="text-lg font-serif font-bold text-brand-brown mb-4 border-b border-brand-gold/20 pb-2">Customer Details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <User className="text-brand-gold shrink-0 mt-1" size={18} />
                  <div>
                    <p className="text-xs text-brand-brown/60 uppercase tracking-wider font-semibold">Name</p>
                    <p className="font-medium text-brand-brown">{customer.name || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="text-brand-gold shrink-0 mt-1" size={18} />
                  <div>
                    <p className="text-xs text-brand-brown/60 uppercase tracking-wider font-semibold">Mobile</p>
                    <p className="font-medium text-brand-brown">{customer.mobile || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 sm:col-span-2">
                  <MapPin className="text-brand-gold shrink-0 mt-1" size={18} />
                  <div>
                    <p className="text-xs text-brand-brown/60 uppercase tracking-wider font-semibold">Delivery Address</p>
                    <p className="font-medium text-brand-brown">{customer.address || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-serif font-bold text-brand-brown mb-4 border-b border-brand-gold/20 pb-2">Order Items</h2>
              {items.length === 0 ? (
                <p className="text-sm text-brand-brown/60">No order items available.</p>
              ) : (
                <ul className="space-y-4">
                  {items.map((item, index) => (
                    <li key={item.productId ?? item.product_id ?? index} className="flex items-center gap-4">
                      <div className="h-12 w-12 shrink-0 rounded-xl bg-brand-bg flex items-center justify-center border border-brand-gold/10">
                        <Package className="text-brand-gold/50" size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-brand-brown truncate">{item.name || 'Product'}</p>
                        {item.selectedColor && <p className="text-sm text-brand-brown/60">Color: {item.selectedColor}</p>}
                        <p className="text-sm text-brand-brown/60">Qty: {item.quantity ?? 0}</p>
                      </div>
                      <p className="font-bold text-brand-brown">
                        Rs. {(Number(item.price || 0) * Number(item.quantity || 0)).toLocaleString('en-LK')}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {order.promo && (
              <section className="bg-green-50/50 p-4 rounded-xl border border-green-200">
                <h3 className="text-sm font-bold text-green-800 mb-1">First-Time Customer Promo Applied</h3>
                <p className="text-sm text-green-700">Free Gift: {order.promo.perfume || 'Gift'} (20% discount applied)</p>
              </section>
            )}

            <div className="border-t border-brand-gold/20 pt-4 flex justify-between items-center">
              <span className="text-lg font-serif font-bold text-brand-brown">Total Amount</span>
              <span className="text-2xl font-bold text-brand-gold-dark">
                Rs. {Number(order.total || 0).toLocaleString('en-LK')}
              </span>
            </div>

          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}