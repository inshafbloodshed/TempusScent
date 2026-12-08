export function getDiscountedPrice(product, categoryDiscountPercents = {}) {
  const price = Number(product.price)
  const percent = Math.min(100, Math.max(0, Number(categoryDiscountPercents[product.category]) || 0))
  return price * (1 - percent / 100)
}
