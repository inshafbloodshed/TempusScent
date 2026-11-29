const ADMIN_WHATSAPP_NUMBER = '725335460';

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString('en-LK')}`;

export function getWhatsAppOrderUrl(order) {
  const items = order.items
    .map((item) => {
      const lineTotal = item.isGift ? 'FREE GIFT' : formatPrice(item.price * item.quantity);
      return `- ${item.name} x ${item.quantity}: ${lineTotal}`;
    })
    .join('\n');

  const message = [
    'New order',
    `Order reference: ${order.id}`,
    `Customer: ${order.customer.name}`,
    `Phone: ${order.customer.mobile}`,
    `Delivery address: ${order.customer.address}`,
    '',
    'Items:',
    items,
    '',
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Discount: ${formatPrice(order.discountAmount ?? 0)}`,
    `Order total: ${formatPrice(order.total)}`,
  ].join('\n');

  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function openWhatsAppOrder(url) {
  window.location.assign(url);
}
