import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Menu, X, Search, User, Heart, ShoppingBag, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const {
    currentView,
    setView,
    currentUser,
    logout,
    cartItemsCount,
    wishlist,
    searchQuery,
    categories,
    selectedStylistTab,
    setSelectedStylistTab,
  } = useAppStore();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      useAppStore.setState({ searchQuery: searchValue });
      setView('shop');
      setIsSearchOpen(false);
    }
  };

  const handleCategoryClick = (slug: string) => {
    setView('shop', { categorySlug: slug });
    setIsMobileMenuOpen(false);
  };

  const activeCategoryClass = (slug: string) => {
    const isShop = currentView === 'shop';
    const isSameCat = useAppStore.getState().selectedCategorySlug === slug;
    return isShop && isSameCat
      ? 'border-b-2 border-luxury-dark text-luxury-dark'
      : 'text-neutral-500 hover:text-luxury-dark transition-colors duration-200';
  };

  return (
    <>
      <header id="app-header" className="sticky top-0 z-50 bg-luxury-light/80 backdrop-blur-md border-b border-black/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Mobile Menu Trigger */}
            <div className="flex lg:hidden">
              <button
                id="mobile-menu-trigger"
                onClick={() => setIsMobileMenuOpen(true)}
                className="text-luxury-dark hover:opacity-70 p-1"
                aria-label="Open Menu"
              >
                <Menu className="w-6 h-6 stroke-[1.5]" />
              </button>
            </div>

            {/* Editorial Nav Menu - Left (Desktop) */}
            <nav id="desktop-nav" className="hidden lg:flex space-x-6 xl:space-x-8 items-center h-full">
              {categories.map((category) => (
                <button
                  key={category.id}
                  id={`nav-link-${category.slug}`}
                  onClick={() => handleCategoryClick(category.slug)}
                  className={`text-xs uppercase tracking-widest font-sans font-medium h-full flex items-center border-b-2 border-transparent cursor-pointer ${activeCategoryClass(category.slug)}`}
                >
                  {category.name}
                </button>
              ))}
            </nav>

            {/* Elegant Branding - Center */}
            <div className="flex-1 flex justify-center lg:absolute lg:left-1/2 lg:-translate-x-1/2">
              <button
                id="brand-logo"
                onClick={() => setView('home')}
                className="luxury-title text-3xl tracking-[0.25em] uppercase font-bold text-luxury-dark cursor-pointer select-none"
              >
                AURA<span className="text-luxury-emerald font-bold font-sans">.</span>
              </button>
            </div>

            {/* Utility Icons & Tools - Right */}
            <div className="flex items-center space-x-4 lg:space-x-5 h-full">
              
              {/* Extra Tools on Desktop (hidden on mobile/tablet) */}
              <div className="hidden lg:flex items-center space-x-5 xl:space-x-6 mr-2 h-full">
                <button
                  id="nav-link-stylist"
                  onClick={() => {
                    setView('stylist');
                    setSelectedStylistTab('lookbook');
                  }}
                  className={`text-xs uppercase tracking-widest font-sans font-semibold h-full flex items-center border-b-2 border-transparent cursor-pointer transition-colors duration-200 ${
                    currentView === 'stylist' && selectedStylistTab !== 'couture'
                      ? 'border-b-2 border-luxury-dark text-luxury-dark'
                      : 'text-neutral-500 hover:text-luxury-dark'
                  }`}
                >
                  AI Stylist
                </button>
                <button
                  id="nav-link-couture"
                  onClick={() => {
                    setView('stylist');
                    setSelectedStylistTab('couture');
                  }}
                  className={`text-xs uppercase tracking-widest font-sans font-semibold h-full flex items-center border-b-2 border-transparent cursor-pointer transition-colors duration-200 ${
                    currentView === 'stylist' && selectedStylistTab === 'couture'
                      ? 'border-b-2 border-luxury-dark text-luxury-dark'
                      : 'text-neutral-500 hover:text-luxury-dark'
                  }`}
                >
                  Couture Lab
                </button>
              </div>

              {/* Minimal Search Button */}
              <button
                id="nav-search-button"
                onClick={() => setIsSearchOpen(true)}
                className="text-luxury-dark hover:opacity-70 p-1 cursor-pointer transition-opacity"
                aria-label="Search"
              >
                <Search className="w-5 h-5 stroke-[1.5]" />
              </button>

              {/* Wishlist Button */}
              <button
                id="nav-wishlist-button"
                onClick={() => setView('wishlist')}
                className="text-luxury-dark hover:opacity-70 p-1 cursor-pointer transition-opacity relative"
                aria-label="Wishlist"
              >
                <Heart className={`w-5 h-5 stroke-[1.5] ${wishlist.length > 0 ? 'fill-rose-500 stroke-rose-500' : ''}`} />
                {wishlist.length > 0 && (
                  <span id="wishlist-badge" className="absolute -top-1 -right-1 bg-luxury-dark text-white text-[9px] w-4.5 h-4.5 flex items-center justify-center rounded-full font-sans">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart Button */}
              <button
                id="nav-cart-button"
                onClick={() => setView('cart')}
                className="text-luxury-dark hover:opacity-70 p-1 cursor-pointer transition-opacity relative"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
                {cartItemsCount() > 0 && (
                  <span id="cart-badge" className="absolute -top-1 -right-1 bg-luxury-dark text-white text-[9px] w-4.5 h-4.5 flex items-center justify-center rounded-full font-sans font-medium">
                    {cartItemsCount()}
                  </span>
                )}
              </button>

              {/* Profile / Log In */}
              <div className="relative group hidden sm:block">
                <button
                  id="nav-profile-button"
                  onClick={() => setView('profile')}
                  className="text-luxury-dark hover:opacity-70 p-1 cursor-pointer transition-opacity flex items-center space-x-1"
                  aria-label="Profile"
                >
                  {currentUser?.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.fullName || 'User'}
                      className="w-6 h-6 rounded-full object-cover border border-neutral-200"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User className="w-5 h-5 stroke-[1.5]" />
                  )}
                </button>
                {currentUser && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-neutral-100 rounded-none shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="px-4 py-2 border-b border-neutral-50 text-xs font-semibold text-neutral-400 uppercase tracking-widest">
                      Account
                    </div>
                    <button
                      id="profile-dropdown-view-profile"
                      onClick={() => setView('profile')}
                      className="w-full text-left px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                    >
                      My Profile
                    </button>
                    <button
                      id="profile-dropdown-logout"
                      onClick={logout}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer flex items-center space-x-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      </header>

      {/* Slide-out Mobile Sidebar Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              id="mobile-menu-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-100"
            />
            <motion.div
              id="mobile-menu-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-white z-101 shadow-2xl flex flex-col p-6 font-sans"
            >
              <div className="flex justify-between items-center mb-8">
                <span className="luxury-title text-2xl tracking-[0.2em] text-luxury-dark uppercase">
                  AURA
                </span>
                <button
                  id="mobile-menu-close"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 cursor-pointer hover:opacity-60"
                  aria-label="Close Menu"
                >
                  <X className="w-6 h-6 stroke-[1.5]" />
                </button>
              </div>

              <div className="space-y-6 flex-1">
                <div className="border-b border-neutral-100 pb-4">
                  <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-semibold mb-3">Categories</p>
                  <div className="space-y-4">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        id={`mobile-nav-link-${category.slug}`}
                        onClick={() => handleCategoryClick(category.slug)}
                        className="block w-full text-left text-sm uppercase tracking-wider font-medium text-luxury-dark hover:opacity-70 cursor-pointer"
                      >
                        {category.name}
                      </button>
                    ))}
                    <button
                      id="mobile-nav-link-stylist"
                      onClick={() => { setView('stylist'); setSelectedStylistTab('lookbook'); setIsMobileMenuOpen(false); }}
                      className="block w-full text-left text-sm uppercase tracking-wider font-medium text-luxury-dark hover:opacity-70 cursor-pointer flex items-center justify-between"
                    >
                      <span>AI STYLIST</span>
                    </button>
                    <button
                      id="mobile-nav-link-couture"
                      onClick={() => { setView('stylist'); setSelectedStylistTab('couture'); setIsMobileMenuOpen(false); }}
                      className="block w-full text-left text-sm uppercase tracking-wider font-medium text-luxury-emerald hover:opacity-70 cursor-pointer flex items-center justify-between"
                    >
                      <span>COUTURE LAB</span>
                      <span className="w-2 h-2 bg-luxury-emerald rounded-full animate-pulse"></span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <button
                    id="mobile-nav-wishlist"
                    onClick={() => { setView('wishlist'); setIsMobileMenuOpen(false); }}
                    className="flex items-center space-x-3 text-sm text-neutral-600 hover:text-luxury-dark w-full text-left cursor-pointer"
                  >
                    <Heart className="w-4 h-4 stroke-[1.5]" />
                    <span>Wishlist ({wishlist.length})</span>
                  </button>
                  <button
                    id="mobile-nav-profile"
                    onClick={() => { setView('profile'); setIsMobileMenuOpen(false); }}
                    className="flex items-center space-x-3 text-sm text-neutral-600 hover:text-luxury-dark w-full text-left cursor-pointer"
                  >
                    <User className="w-4 h-4 stroke-[1.5]" />
                    <span>{currentUser ? 'My Profile' : 'Sign In'}</span>
                  </button>
                </div>
              </div>

              {currentUser && (
                <div className="border-t border-neutral-100 pt-6 mt-auto">
                  <div className="flex items-center space-x-3 mb-4">
                    {currentUser.avatarUrl ? (
                      <img
                        src={currentUser.avatarUrl}
                        alt="Profile"
                        className="w-8 h-8 rounded-full"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-neutral-100 flex items-center justify-center rounded-full text-luxury-dark font-semibold">
                        {currentUser.fullName?.[0] || currentUser.email[0].toUpperCase()}
                      </div>
                    )}
                    <div className="truncate flex-1">
                      <p className="text-xs font-semibold text-luxury-dark truncate">{currentUser.fullName || 'Member'}</p>
                      <p className="text-[10px] text-neutral-400 truncate">{currentUser.email}</p>
                    </div>
                  </div>
                  <button
                    id="mobile-nav-logout"
                    onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                    className="w-full py-2 bg-neutral-50 hover:bg-neutral-100 text-xs text-rose-600 text-center font-medium uppercase tracking-wider cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Elegant Full-screen Backdrop Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            id="search-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-luxury-light/95 backdrop-blur-md z-150 flex flex-col justify-start pt-28 px-4"
          >
            <div className="max-w-3xl mx-auto w-full">
              <div className="flex justify-between items-center mb-10">
                <span className="luxury-heading text-sm text-neutral-400">Search Catalog</span>
                <button
                  id="search-overlay-close"
                  onClick={() => setIsSearchOpen(false)}
                  className="p-1 cursor-pointer hover:opacity-60"
                  aria-label="Close Search"
                >
                  <X className="w-6 h-6 stroke-[1.5]" />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="relative border-b border-luxury-dark pb-3">
                <input
                  id="search-overlay-input"
                  type="text"
                  placeholder="Enter keywords (e.g. cashmere, wool, blazer...)"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="w-full bg-transparent border-none text-2xl font-light outline-none font-sans pr-10"
                  autoFocus
                />
                <button
                  id="search-overlay-submit"
                  type="submit"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-luxury-dark cursor-pointer"
                >
                  <Search className="w-6 h-6 stroke-[1.5]" />
                </button>
              </form>

              <div className="mt-8">
                <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold mb-4">Suggested Searches</p>
                <div className="flex flex-wrap gap-2">
                  {['Coat', 'Merino', 'Linen', 'Silk', 'Leather', 'Saddle Bag'].map((term) => (
                    <button
                      key={term}
                      id={`suggested-search-${term.replace(/\s+/g, '-').toLowerCase()}`}
                      onClick={() => { setSearchValue(term); useAppStore.setState({ searchQuery: term }); setView('shop'); setIsSearchOpen(false); }}
                      className="px-3 py-1.5 bg-neutral-100 hover:bg-luxury-dark hover:text-white text-xs text-neutral-600 transition-colors cursor-pointer rounded-none uppercase tracking-wider"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
