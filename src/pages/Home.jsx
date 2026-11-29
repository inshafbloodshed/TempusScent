import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import CategoryBar from '../components/CategoryBar';
import FeaturedProducts from '../components/FeaturedProducts';
import PromoBanner from '../components/PromoBanner';
import Footer from '../components/Footer';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../lib/useStore';

export default function Home({ initialFilter = '' }) {
  const { categories } = useStore();
  const location = useLocation();
  const routeSearchQuery = new URLSearchParams(location.search).get('search') ?? initialFilter;
  const routeCategory = new URLSearchParams(location.search).get('category');
  const [selectedCategory, setSelectedCategory] = useState(
    routeCategory && categories.includes(routeCategory) ? routeCategory : 'Recommended'
  );
  const [searchQuery, setSearchQuery] = useState(routeSearchQuery);
  const [hideHero, setHideHero] = useState(Boolean(routeSearchQuery));

  const activeCategory = selectedCategory === 'Recommended' || categories.includes(selectedCategory)
    ? selectedCategory
    : 'Recommended';

  const scrollToProducts = () => {
    window.requestAnimationFrame(() => {
      document.getElementById('featured-products')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    if (query.trim()) setHideHero(true);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSearchQuery('');
    setHideHero(true);
    scrollToProducts();
  };

  const handleLogoClick = () => {
    setSelectedCategory('Recommended');
    setSearchQuery('');
    setHideHero(false);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleExploreCollection = () => {
    setSelectedCategory('Recommended');
    setSearchQuery('');
    setHideHero(true);
    scrollToProducts();
  };

  return (
    <div className="min-h-screen bg-transparent selection:bg-brand-gold selection:text-white">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchSubmit={scrollToProducts}
        onLogoClick={handleLogoClick}
      />
      <main>
        {!hideHero && <Hero onExploreCollection={handleExploreCollection} />}
        <CategoryBar
          selectedCategory={activeCategory}
          onSelectCategory={handleCategoryChange}
        />
        <FeaturedProducts selectedCategory={activeCategory} searchQuery={searchQuery} />
        <PromoBanner />
      </main>
      <Footer />
    </div>
  );
}