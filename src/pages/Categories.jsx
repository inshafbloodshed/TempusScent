import { Grid2X2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useStore } from '../lib/useStore'

export default function Categories() {
  const { categories, categoryImages, products } = useStore()

  return (
    <div className="min-h-screen bg-transparent selection:bg-brand-gold selection:text-white">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-7 sm:px-6 sm:pt-12 lg:px-8">
        <div className="mb-6 flex items-center gap-3 sm:mb-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold/10 text-brand-gold-dark">
            <Grid2X2 size={20} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold-dark">Browse by category</p>
            <h1 className="font-serif text-2xl font-bold text-brand-brown sm:text-4xl">Explore categories</h1>
          </div>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {categories.map((category) => {
              const fallbackProduct = products.find((product) => product.category === category)
              const image = categoryImages?.[category] || fallbackProduct?.image
              const count = products.filter((product) => product.category === category).length

              return (
                <Link
                  key={category}
                  to={`/?category=${encodeURIComponent(category)}`}
                  className="glass-panel group min-w-0 overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-lg"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-brand-bg">
                    {image ? (
                      <img
                        src={image}
                        alt={category}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-brand-gold-dark">
                        <Grid2X2 size={36} />
                      </div>
                    )}
                  </div>
                  <div className="p-3 sm:p-4">
                    <h2 className="truncate font-serif text-base font-bold text-brand-brown sm:text-lg">{category}</h2>
                    <p className="mt-1 text-xs text-brand-brown/60">{count} item{count === 1 ? '' : 's'}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <p className="glass-panel px-5 py-10 text-center text-brand-brown/70 sm:px-6 sm:py-12">
            No categories have been added yet.
          </p>
        )}
      </main>
      <Footer />
    </div>
  )
}
