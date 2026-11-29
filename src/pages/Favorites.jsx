import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { useStore } from '../lib/useStore'

export default function Favorites() {
  const { favorites, products } = useStore()
  const favoriteProducts = products.filter((product) => favorites.includes(product.id))

  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10 md:py-14 lg:px-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">Your collection</p>
        <h1 className="mb-8 font-serif text-3xl font-bold text-brand-brown md:text-4xl">Your favourites</h1>
        {favoriteProducts.length === 0 ? (
          <div className="glass-panel px-5 py-12 text-center sm:px-6 sm:py-14">
            <h2 className="font-serif text-xl font-semibold">No favourites saved yet</h2>
            <p className="mt-2 text-sm text-brand-brown/70">Tap the heart on a product to keep it here.</p>
            <Link to="/" className="btn-gold mx-auto mt-6 w-fit">Explore products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {favoriteProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
