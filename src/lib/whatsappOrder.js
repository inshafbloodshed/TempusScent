export const getWhatsAppOrderUrl = (order) => {
  const phone = '778322527'; // Your WhatsApp number
  const orderLink = `${window.location.origin}/order/${order.accessToken ?? order.id}`;
  
  const message = `🛍️ *New Order Received!*\nOrder Ref: ${order.id.slice(0, 8).toUpperCase()}\n\nClick the secure link below to view full order details:\n${orderLink}`;
  
  // encodeURIComponent ensures the text and link are formatted perfectly
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};

export const openWhatsAppOrder = (url) => {
  if (url) {
    // Opening in a new tab
    window.open(url, '_blank');
  }
};