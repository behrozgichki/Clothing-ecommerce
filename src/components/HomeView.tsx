import { useAppStore } from '../store/useAppStore';
import { ArrowRight, ShoppingBag, Eye, Heart } from 'lucide-react';
import { motion } from 'motion/react';

export default function HomeView() {
  const { setView, addToCart, toggleWishlist, isInWishlist, products, categories } = useAppStore();

  // Highlight featured products on the homepage dynamically
  const featuredProducts = products.filter((product) => product.featured);

  return (
    <div id="home-view" className="space-y-24 pb-24">
      
      {/* 1. Hero Editorial Section (Geometric Balance Theme) */}
      <section id="hero-banner" className="flex flex-col md:flex-row min-h-[90vh] md:h-[85vh] border-b border-black/10 overflow-hidden">
        {/* Left Hero Column */}
        <div className="w-full md:w-1/2 bg-luxury-light p-8 sm:p-12 md:p-16 flex flex-col justify-between border-b md:border-b-0 md:border-r border-black/10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-[10px] uppercase tracking-[0.3em] text-luxury-emerald font-bold block mb-4">
              SPRING / SUMMER 2026
            </span>
            <h1 className="luxury-title text-5xl sm:text-7xl lg:text-8xl font-light leading-[0.95] tracking-tight mb-8 text-luxury-dark">
              ESSENTIAL<br />ARCHIVE
            </h1>
            <p className="max-w-xs text-xs sm:text-sm leading-relaxed text-neutral-500 font-light font-sans">
              Exploring the intersection of raw materiality and precise tailoring. A study in minimal silhouettes designed for the modern architect.
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex gap-4 mt-8"
          >
            <button
              id="hero-explore-button"
              onClick={() => setView('shop')}
              className="px-6 sm:px-8 py-3.5 bg-luxury-dark text-white text-[11px] uppercase tracking-widest hover:bg-luxury-emerald transition-colors font-medium cursor-pointer"
            >
              Shop Collection
            </button>
            <button
              id="hero-lookbook-button"
              onClick={() => setView('shop', { categorySlug: 'new-arrivals' })}
              className="px-6 sm:px-8 py-3.5 border border-luxury-dark text-[11px] uppercase tracking-widest hover:bg-luxury-dark hover:text-white transition-all font-medium cursor-pointer"
            >
              Lookbook
            </button>
          </motion.div>
        </div>

        {/* Right Geometric Grid */}
        <div className="w-full md:w-1/2 flex flex-col">
          {/* Top Row Grid */}
          <div className="flex h-1/2 border-b border-black/10">
            {/* Top Left Cell: Outerwear */}
            <div
              id="hero-grid-outerwear"
              onClick={() => setView('shop', { categorySlug: 'womenswear' })}
              className="w-1/2 border-r border-black/10 bg-[#E5E5E1] p-6 sm:p-8 flex flex-col justify-end group cursor-pointer overflow-hidden relative"
            >
              <div className="overflow-hidden mb-4 h-32 sm:h-40 w-full relative">
                <img
                  src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80"
                  alt="Structured Outerwear"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-[11px] sm:text-xs uppercase tracking-widest font-semibold text-luxury-dark">Structured Outerwear</h3>
              <span className="text-[9px] sm:text-[10px] text-neutral-500 mt-1 uppercase tracking-widest font-medium">Browse Items</span>
            </div>

            {/* Top Right Cell: Refined Knits */}
            <div
              id="hero-grid-knits"
              onClick={() => setView('shop', { categorySlug: 'menswear' })}
              className="w-1/2 bg-luxury-beige p-6 sm:p-8 flex flex-col justify-between group cursor-pointer"
            >
              <div className="text-right">
                <span className="text-[32px] sm:text-[40px] font-light leading-none text-luxury-emerald">01</span>
              </div>
              <div>
                <h3 className="text-[11px] sm:text-xs uppercase tracking-widest font-semibold text-luxury-dark">Refined Knits</h3>
                <p className="text-[10px] text-neutral-500 mt-2 leading-relaxed tracking-wide font-sans">
                  Hand-finished merino wool blends in earth-tone palettes.
                </p>
              </div>
            </div>
          </div>
          
          {/* Bottom Emerald Series */}
          <div
            id="hero-grid-emerald"
            onClick={() => setView('shop')}
            className="h-1/2 bg-luxury-dark text-white p-8 sm:p-12 flex flex-col justify-center items-center text-center group cursor-pointer"
          >
            <div className="w-12 h-[1px] bg-luxury-emerald mb-4 sm:mb-6 transition-all group-hover:w-20"></div>
            <h2 className="text-2xl sm:text-3xl font-light tracking-wide mb-3 sm:mb-4 text-white uppercase">The Emerald Series</h2>
            <p className="text-[10px] sm:text-[11px] text-neutral-400 uppercase tracking-[0.2em] mb-4 sm:mb-8">Limited Release Exclusive</p>
            <span className="text-[9px] sm:text-[10px] uppercase tracking-widest border-b border-luxury-emerald pb-1 hover:text-luxury-emerald transition-colors text-white">
              View Edition
            </span>
          </div>
        </div>
      </section>

      {/* 2. Brand Philosophy (Sleek Grid) */}
      <section id="brand-ethos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left border-y border-neutral-100 py-16">
          <div className="space-y-3">
            <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">01 / ORIGIN</span>
            <h3 className="luxury-title text-xl text-luxury-dark">Sustainably Cultivated</h3>
            <p className="text-xs text-neutral-500 font-light leading-relaxed">
              Every fiber in our cashmere, wool, and linen blends is ethically sourced and traceably harvested, protecting ecosystems.
            </p>
          </div>
          <div className="space-y-3">
            <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">02 / STRUCTURE</span>
            <h3 className="luxury-title text-xl text-luxury-dark">Architectural Fit</h3>
            <p className="text-xs text-neutral-500 font-light leading-relaxed">
              Designed in our Copenhagen studio with precise alignment, fluid drapes, and seam structures that elevate standard silhouettes.
            </p>
          </div>
          <div className="space-y-3">
            <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">03 / TIME</span>
            <h3 className="luxury-title text-xl text-luxury-dark">Eternal Lifespan</h3>
            <p className="text-xs text-neutral-500 font-light leading-relaxed">
              We stand against fast fashion. Our pieces are crafted with dense double-weaving to preserve texture, shape, and value for decades.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Luxury Category Grid */}
      <section id="category-showcase" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-12">
          <span className="text-[10px] uppercase tracking-[0.2em] font-sans font-semibold text-neutral-400">Curated Categories</span>
          <h2 className="luxury-title text-3xl sm:text-4xl text-luxury-dark font-light">Shop the Editorial</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category) => (
            <div
              key={category.id}
              id={`cat-card-${category.slug}`}
              onClick={() => setView('shop', { categorySlug: category.slug })}
              className="group cursor-pointer relative aspect-[3/4] overflow-hidden bg-neutral-100"
            >
              <img
                src={category.imageUrl || ''}
                alt={category.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out select-none"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
              
              <div className="absolute bottom-6 left-6 text-white space-y-1">
                <h3 className="luxury-title text-xl tracking-wider">{category.name}</h3>
                <p className="text-[10px] text-neutral-300 font-light tracking-wide truncate max-w-[200px]">
                  {category.description}
                </p>
                <span className="text-[9px] uppercase tracking-widest font-semibold border-b border-white pb-0.5 inline-block pt-2 group-hover:translate-x-1 transition-transform">
                  Explore
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Featured Products (The Spotlights) */}
      <section id="featured-spotlight" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-12 gap-4">
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.2em] font-sans font-semibold text-neutral-400">Seasonal Highlight</span>
            <h2 className="luxury-title text-3xl sm:text-4xl text-luxury-dark font-light">Featured Silhouettes</h2>
          </div>
          <button
            id="featured-view-all"
            onClick={() => setView('shop')}
            className="text-xs uppercase tracking-widest font-semibold border-b border-luxury-dark pb-1 text-luxury-dark self-start sm:self-auto cursor-pointer hover:opacity-70 transition-opacity"
          >
            View Full Catalog
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.slice(0, 4).map((product) => {
            const isWish = isInWishlist(product.id);
            return (
              <div key={product.id} id={`product-card-${product.id}`} className="group flex flex-col space-y-4 relative">
                
                {/* Image Container with Badges & Hover Controls */}
                <div className="aspect-[3/4] overflow-hidden bg-neutral-50 relative group">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 ease-out select-none"
                    onClick={() => setView('product-detail', { productId: product.id })}
                    referrerPolicy="no-referrer"
                  />
                  {product.images[1] && (
                    <img
                      src={product.images[1]}
                      alt={product.name}
                      className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      referrerPolicy="no-referrer"
                    />
                  )}

                  {/* Sale/Promo Tag */}
                  {product.compareAtPrice && (
                    <span className="absolute top-4 left-4 bg-rose-600 text-white text-[9px] font-sans font-medium uppercase tracking-widest px-2.5 py-1">
                      Sale
                    </span>
                  )}

                  {/* Floating Action Overlay */}
                  <div className="absolute inset-x-0 bottom-4 px-4 flex gap-2 justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      id={`card-quick-add-${product.id}`}
                      onClick={() => addToCart(product, product.sizes[0] || 'M', product.colors[0], 1)}
                      className="flex-1 bg-white hover:bg-luxury-dark hover:text-white text-[10px] uppercase tracking-wider font-semibold py-2.5 transition-all text-luxury-dark cursor-pointer flex items-center justify-center space-x-1 border border-neutral-100"
                      title="Quick Add to Bag"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                    <button
                      id={`card-view-details-${product.id}`}
                      onClick={() => setView('product-detail', { productId: product.id })}
                      className="bg-white hover:bg-luxury-dark hover:text-white p-2.5 transition-all text-luxury-dark cursor-pointer border border-neutral-100"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Wishlist Button (Always Visible Upper Right) */}
                  <button
                    id={`card-wishlist-toggle-${product.id}`}
                    onClick={() => toggleWishlist(product.id)}
                    className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 hover:bg-white transition-all shadow-sm cursor-pointer"
                    aria-label="Toggle Wishlist"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-rose-500 stroke-rose-500' : 'text-luxury-dark'}`} />
                  </button>
                </div>

                {/* Info and Pricing */}
                <div className="space-y-1">
                  <div className="flex justify-between items-start gap-4">
                    <button
                      id={`product-title-link-${product.id}`}
                      onClick={() => setView('product-detail', { productId: product.id })}
                      className="text-xs uppercase tracking-wider font-sans font-medium hover:opacity-70 text-left cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <div className="text-xs font-sans font-medium text-neutral-800 shrink-0">
                      {product.compareAtPrice ? (
                        <div className="flex items-center space-x-1.5">
                          <span className="text-rose-600">${product.price}</span>
                          <span className="text-neutral-400 line-through font-light">${product.compareAtPrice}</span>
                        </div>
                      ) : (
                        <span>${product.price}</span>
                      )}
                    </div>
                  </div>
                  <p className="text-[10px] text-neutral-400 tracking-wide font-light">
                    {product.categoryName}
                  </p>
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Lookbook Ambient Spotlight */}
      <section id="ambient-editorial" className="relative h-[60vh] flex items-center overflow-hidden bg-neutral-900">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&q=80"
            alt="AURA Winter Collection"
            className="w-full h-full object-cover opacity-50 select-none"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-md bg-white p-10 sm:p-12 space-y-6 text-luxury-dark shadow-2xl">
            <span className="text-[9px] uppercase tracking-widest font-bold text-neutral-400">Editorial Essay</span>
            <h2 className="luxury-title text-2xl sm:text-3xl font-light">The Pure Wool & Merino Capsule</h2>
            <p className="text-xs text-neutral-500 leading-relaxed font-light">
              Introducing un-dyed, completely natural wools crafted using ancient circular weaving models. Gentle on your skin, light on the Earth.
            </p>
            <button
              id="editorial-shop-btn"
              onClick={() => setView('shop', { categorySlug: 'new-arrivals' })}
              className="px-6 py-3 bg-luxury-dark text-white hover:bg-neutral-800 text-[10px] font-semibold uppercase tracking-widest cursor-pointer transition-colors"
            >
              Shop Knitwear
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
