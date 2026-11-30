import { Search, Heart, ShoppingBag, House, Grid2X2 } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/useStore';
import { useState } from 'react';

export default function Navbar({ searchQuery = '', onSearchChange, onSearchSubmit, onLogoClick }) {
  const { cart, favorites } = useStore();
  const navigate = useNavigate();
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const currentSearchQuery = onSearchChange ? searchQuery : localSearchQuery;

  const updateSearch = (query) => {
    if (onSearchChange) onSearchChange(query);
    else setLocalSearchQuery(query);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit();
      return;
    }

    const query = currentSearchQuery.trim();
    navigate(query ? `/?search=${encodeURIComponent(query)}` : '/');
  };

  return (
    <>
      <header className="relative z-50 mx-auto w-full max-w-[1440px] px-3 pt-3 pb-2 sm:px-4 sm:pt-4">
        
        {/* The grey gradient overlay was completely removed from here */}
        
        <nav className="relative z-10 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-3 transition-all duration-300 md:flex md:flex-nowrap md:justify-between md:rounded-full md:border md:border-white/50 md:bg-white/85 md:px-6 md:py-3 md:shadow-[0_8px_32px_rgba(0,0,0,0.08)] md:backdrop-blur-xl md:p-4">
          
          {/* Logo Section */}
          <div className="flex items-center gap-4">
            <Link to="/" onClick={onLogoClick} className="flex items-center gap-3 group">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-brand-gold p-0.5 transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_0_15px_rgba(180,134,69,0.5)] sm:h-11 sm:w-11">
                <img src="/Logo.png" alt="Tempus Scent logo" className="w-full h-full rounded-full object-cover" />
              </div>
              <div className="flex flex-col items-start hidden sm:flex">
                <h1 className="text-lg font-serif font-bold text-brand-gold tracking-widest leading-tight group-hover:text-brand-gold-dark transition-colors">
                  Tempus Scent
                </h1>
                <span className="text-[9px] tracking-[0.2em] text-brand-gold-dark uppercase">
                  Watches & More
                </span>
              </div>
            </Link>
          </div>

          {/* Search Bar with Brown Border */}
          <form
            role="search"
            onSubmit={handleSubmit}
            className="flex min-w-0 w-full items-center rounded-full border-2 border-brand-brown/40 bg-white/60 px-3 py-2 text-brand-brown/70 transition-all duration-300 focus-within:border-brand-brown focus-within:bg-white/90 focus-within:shadow-[0_0_15px_rgba(62,39,35,0.15)] sm:px-4 md:order-none md:mx-8 md:w-auto md:max-w-md md:flex-1 md:px-5"
          >
            <input
              type="search"
              value={currentSearchQuery}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Search products or categories..."
              aria-label="Search products or categories"
              className="min-w-0 flex-1 bg-transparent py-0.5 text-base outline-none placeholder:text-brand-brown/50 md:text-sm"
            />
            <button type="submit" className="ml-3 shrink-0 text-brand-brown/60 transition-all duration-300 hover:scale-110 hover:text-brand-brown" aria-label="Search">
              <Search size={18} />
            </button>
          </form>

          {/* Desktop Icons */}
          <div className="hidden items-center gap-2 text-brand-brown/80 md:flex sm:gap-4">
            <Link 
              to="/favorites" 
              className="group relative p-2 rounded-full hover:bg-white/60 hover:shadow-sm transition-all duration-300" 
              aria-label={`Favorites, ${favorites.length} saved`}
            >
              <Heart size={20} className="group-hover:text-brand-gold group-hover:scale-110 transition-transform duration-300" />
              {favorites.length > 0 && (
                <span className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] text-white shadow-md">
                  {favorites.length}
                </span>
              )}
            </Link>
            <Link 
              to="/cart" 
              className="group relative rounded-full p-2 transition-all duration-300 hover:bg-white/60 hover:shadow-sm"
              aria-label={`Shopping cart, ${cartCount} items`}
            >
              <ShoppingBag size={20} className="transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:text-brand-gold" />
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] text-white shadow-md">
                {cartCount}
              </span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-[60] grid grid-cols-4 rounded-t-2xl border border-b-0 border-white/70 bg-white/75 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl md:hidden"
      >
        {[
          { to: '/', label: 'Home', icon: House, end: true, onClick: onLogoClick },
          { to: '/categories', label: 'Categories', icon: Grid2X2 },
          { to: '/favorites', label: 'Favourites', icon: Heart },
          { to: '/cart', label: 'Cart', icon: ShoppingBag, count: cartCount },
        ].map(({ to, label, icon: Icon, end, count, onClick }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClick}
            className={({ isActive }) => `relative flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors ${
              isActive ? 'text-brand-gold-dark' : 'text-brand-brown/65 hover:text-brand-gold-dark'
            }`}
          >
            <span className="relative">
              <Icon size={20} aria-hidden="true" />
              {typeof count === 'number' && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] text-white">
                  {count}
                </span>
              )}
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}