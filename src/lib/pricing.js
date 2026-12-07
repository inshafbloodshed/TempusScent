export function getDiscountedPrice(product, categoryDiscounts = {}) {
  const price = Number(product.price)
  const discount = Math.min(Math.max(0, Number(categoryDiscounts[product.category]) || 0), price)
  return price - discount
}
