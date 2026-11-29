export function isEligibleGiftPerfume(product) {
  const price = Number(product.price);
  const productDescription = `${product.name ?? ''} ${product.category ?? ''}`.toLocaleLowerCase();

  return productDescription.includes('perfume') && price > 300 && price < 700;
}
