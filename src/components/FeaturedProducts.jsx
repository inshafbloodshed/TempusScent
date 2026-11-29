import ProductCard from './ProductCard';
import { useStore } from '../lib/useStore';

export default function FeaturedProducts({ selectedCategory, searchQuery = '' }) {
  const { products } = useStore();
  const query = searchQuery.trim().toLocaleLowerCase();
  const categoryProducts = selectedCategory === 'Recommended'
    ? products
    : products.filter((product) => product.category === selectedCategory);
  const visibleProducts = query
    ? categoryProducts.filter((product) =>
      product.name.toLocaleLowerCase().includes(query)
      || product.category.toLocaleLowerCase().includes(query)
    )
    : categoryProducts;

  return (
    <section id="featured-products" className="w-full scroll-mt-24 px-4 pt-4 pb-16 sm:px-6">
      {/* Product Grid */}
      {visibleProducts.length === 0 ? (
        <p className="glass-panel px-5 py-10 text-center text-brand-brown/70 sm:px-6 sm:py-12">
          {query
            ? `No products or categories match "${searchQuery.trim()}".`
            : 'No products in this category yet.'}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}