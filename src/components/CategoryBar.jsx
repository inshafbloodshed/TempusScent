import { useStore } from '../lib/useStore';

export default function CategoryBar({ selectedCategory, onSelectCategory }) {
  const { categories } = useStore();
  const allCategories = ['Recommended', ...categories];

  return (
    <div className="w-full px-3 py-5 sm:px-6 sm:py-8">
      <h2 className="text-2xl font-serif font-bold text-brand-brown sm:text-3xl">Explore your interests</h2>
      <nav
        aria-label="Product categories"
        className="category-scroll mt-4 flex w-full flex-nowrap items-center gap-2 overflow-x-auto overscroll-x-contain pb-1 sm:mt-5 sm:gap-3 sm:pb-2"
      >
        {allCategories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => onSelectCategory(category)}
            aria-pressed={selectedCategory === category}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:px-5 sm:py-2.5 sm:text-sm ${
              selectedCategory === category
                ? 'border-brand-gold bg-brand-gold text-white'
                : 'border-brand-gold/30 text-brand-brown hover:border-brand-gold hover:text-brand-gold-dark'
            }`}
          >
            {category}
          </button>
        ))}
      </nav>
    </div>
  );
}