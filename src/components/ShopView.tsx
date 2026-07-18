import { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { SORT_OPTIONS } from '../constants';
import { Heart, ShoppingBag, Eye, SlidersHorizontal, Search, Grid, List, RefreshCw } from 'lucide-react';

export default function ShopView() {
  const {
    selectedCategorySlug,
    searchQuery,
    setView,
    addToCart,
    toggleWishlist,
    isInWishlist,
    products,
    categories,
  } = useAppStore();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [activeSort, setActiveSort] = useState('featured');
  const [activeSize, setActiveSize] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const handleClearFilters = () => {
    useAppStore.setState({ searchQuery: '', selectedCategorySlug: null });
    setLocalSearch('');
    setActiveSort('featured');
    setActiveSize(null);
    setActiveColor(null);
  };

  // Memoized filter and sort computation
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Filter by Category
    if (selectedCategorySlug) {
      result = result.filter((p) => p.categoryId === `cat-${selectedCategorySlug}`);
    }

    // Filter by Search Query
    const query = (localSearch || searchQuery).trim().toLowerCase();
    if (query) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(query))
      );
    }

    // Filter by Size
    if (activeSize) {
      result = result.filter((p) => p.sizes.includes(activeSize));
    }

    // Filter by Color
    if (activeColor) {
      result = result.filter((p) => p.colors.some((c) => c.name === activeColor));
    }

    // Sorting
    if (activeSort === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (activeSort === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (activeSort === 'newest') {
      result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else if (activeSort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, selectedCategorySlug, searchQuery, localSearch, activeSort, activeSize, activeColor]);

  // Extract all unique colors and sizes for sidebar filters
  const allSizes = ['XS', 'S', 'M', 'L', 'XL', '37', '38', '39', '40', '41', '42'];
  const allColors = Array.from(
    new Set(products.flatMap((p) => p.colors.map((c) => c.name)))
  );

  return (
    <div id="shop-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      
      {/* 1. Header Banner */}
      <div className="border-b border-black/10 pb-8 mb-10 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-[0.25em] font-semibold text-neutral-400">
            AURA Curated Apparel
          </p>
          <h1 className="luxury-title text-3xl sm:text-4xl font-light text-luxury-dark capitalize">
            {selectedCategorySlug ? selectedCategorySlug.replace('-', ' ') : 'All Collections'}
          </h1>
        </div>

        {/* View mode + Sorting */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          
          {/* Search box within shop */}
          <div className="relative border-b border-neutral-300 pb-1 w-48 focus-within:border-luxury-dark transition-colors">
            <input
              id="shop-search-input"
              type="text"
              placeholder="Search in view..."
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                useAppStore.setState({ searchQuery: e.target.value });
              }}
              className="bg-transparent border-none text-xs outline-none pr-6 w-full"
            />
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-neutral-400">Sort by:</span>
            <select
              id="shop-sort-select"
              value={activeSort}
              onChange={(e) => setActiveSort(e.target.value)}
              className="bg-transparent border-none font-medium text-luxury-dark outline-none cursor-pointer pr-1"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Grid/List layout toggle */}
          <div className="hidden sm:flex items-center space-x-1.5 border-l border-neutral-200 pl-4 text-neutral-400">
            <button
              id="layout-grid-button"
              onClick={() => setViewMode('grid')}
              className={`p-1 cursor-pointer transition-colors ${viewMode === 'grid' ? 'text-luxury-dark' : 'hover:text-luxury-dark'}`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              id="layout-list-button"
              onClick={() => setViewMode('list')}
              className={`p-1 cursor-pointer transition-colors ${viewMode === 'list' ? 'text-luxury-dark' : 'hover:text-luxury-dark'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* 2. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 items-start">
        
        {/* Sidebar Filters */}
        <aside id="shop-sidebar" className="space-y-8 lg:col-span-1 border-r border-black/10 pr-6 lg:block hidden">
          
          {/* Active Categories List */}
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">Categories</h3>
            <div className="space-y-2 text-xs">
              <button
                id="filter-cat-all"
                onClick={() => useAppStore.setState({ selectedCategorySlug: null })}
                className={`block w-full text-left font-light transition-colors cursor-pointer ${!selectedCategorySlug ? 'text-luxury-dark font-medium' : 'text-neutral-500 hover:text-luxury-dark'}`}
              >
                All Products ({products.length})
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.categoryId === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    id={`filter-cat-${cat.slug}`}
                    onClick={() => useAppStore.setState({ selectedCategorySlug: cat.slug })}
                    className={`block w-full text-left font-light transition-colors cursor-pointer ${selectedCategorySlug === cat.slug ? 'text-luxury-dark font-medium' : 'text-neutral-500 hover:text-luxury-dark'}`}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Filter */}
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">Sizes</h3>
            <div className="flex flex-wrap gap-1.5">
              {allSizes.map((size) => (
                <button
                  key={size}
                  id={`filter-size-${size}`}
                  onClick={() => setActiveSize(activeSize === size ? null : size)}
                  className={`border px-2.5 py-1.5 text-[10px] font-medium transition-colors cursor-pointer ${activeSize === size ? 'border-luxury-dark bg-luxury-dark text-white' : 'border-neutral-200 text-neutral-600 hover:border-luxury-dark'}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color Filter */}
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">Colors</h3>
            <div className="flex flex-wrap gap-1.5">
              {allColors.map((colorName) => {
                const hex = products.flatMap((p) => p.colors).find((c) => c.name === colorName)?.hex || '#ccc';
                const isSelected = activeColor === colorName;
                return (
                  <button
                    key={colorName}
                    id={`filter-color-${colorName.replace(/\s+/g, '-').toLowerCase()}`}
                    onClick={() => setActiveColor(isSelected ? null : colorName)}
                    className={`flex items-center space-x-1.5 border px-2 py-1 text-[10px] cursor-pointer rounded-full transition-all ${isSelected ? 'border-luxury-dark bg-neutral-50' : 'border-neutral-200 text-neutral-600 hover:border-luxury-dark'}`}
                    title={colorName}
                  >
                    <span className="w-2.5 h-2.5 rounded-full border border-neutral-300 inline-block shrink-0" style={{ backgroundColor: hex }} />
                    <span className="truncate max-w-[80px]">{colorName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reset / Reset All button */}
          {(selectedCategorySlug || searchQuery || localSearch || activeSize || activeColor) && (
            <button
              id="clear-filters-btn"
              onClick={handleClearFilters}
              className="w-full py-2.5 border border-dashed border-neutral-300 text-[10px] text-neutral-500 hover:border-luxury-dark hover:text-luxury-dark uppercase tracking-widest font-semibold flex items-center justify-center space-x-2 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Clear All Filters</span>
            </button>
          )}

        </aside>

        {/* Products Grid / Listing Container */}
        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div id="shop-empty-state" className="text-center py-24 space-y-4">
              <p className="luxury-title text-2xl font-light text-neutral-400">No Editorial Pieces Found</p>
              <p className="text-xs text-neutral-400 font-light max-w-sm mx-auto leading-relaxed">
                We couldn't find items matching your search parameters. Try clearing some filters to explore our full seasonal selection.
              </p>
              <button
                id="empty-state-clear-filters"
                onClick={handleClearFilters}
                className="px-6 py-2.5 bg-luxury-dark text-white text-[10px] font-semibold uppercase tracking-widest cursor-pointer hover:bg-neutral-800"
              >
                Reset Search
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((product) => {
                const isWish = isInWishlist(product.id);
                return (
                  <div key={product.id} id={`shop-grid-card-${product.id}`} className="group flex flex-col space-y-4 relative">
                    <div className="aspect-[3/4] overflow-hidden bg-neutral-50 relative">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 ease-out select-none cursor-pointer"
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

                      {/* Sale Tag */}
                      {product.compareAtPrice && (
                        <span className="absolute top-4 left-4 bg-rose-600 text-white text-[9px] font-sans font-medium uppercase tracking-widest px-2.5 py-1">
                          Sale
                        </span>
                      )}

                      {/* Floating Actions */}
                      <div className="absolute inset-x-0 bottom-4 px-4 flex gap-2 justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                          id={`shop-quick-add-${product.id}`}
                          onClick={() => addToCart(product, product.sizes[0] || 'M', product.colors[0], 1)}
                          className="flex-1 bg-white hover:bg-luxury-dark hover:text-white text-[10px] uppercase tracking-wider font-semibold py-2.5 transition-all text-luxury-dark cursor-pointer flex items-center justify-center space-x-1 border border-neutral-100"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                        <button
                          id={`shop-view-details-${product.id}`}
                          onClick={() => setView('product-detail', { productId: product.id })}
                          className="bg-white hover:bg-luxury-dark hover:text-white p-2.5 transition-all text-luxury-dark cursor-pointer border border-neutral-100"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Wishlist Button */}
                      <button
                        id={`shop-wishlist-toggle-${product.id}`}
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 hover:bg-white transition-all shadow-sm cursor-pointer"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-rose-500 stroke-rose-500' : 'text-luxury-dark'}`} />
                      </button>
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-4">
                        <button
                          id={`shop-product-link-${product.id}`}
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
          ) : (
            /* List Layout */
            <div className="space-y-6">
              {filteredProducts.map((product) => {
                const isWish = isInWishlist(product.id);
                return (
                  <div key={product.id} id={`shop-list-card-${product.id}`} className="group flex flex-col sm:flex-row gap-6 border-b border-neutral-100 pb-6 items-start relative">
                    <div className="aspect-[3/4] w-full sm:w-48 shrink-0 overflow-hidden bg-neutral-50 relative">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 select-none cursor-pointer"
                        onClick={() => setView('product-detail', { productId: product.id })}
                        referrerPolicy="no-referrer"
                      />
                      <button
                        id={`shop-list-wish-${product.id}`}
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm p-1.5 rounded-none cursor-pointer shadow-sm"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-rose-500 stroke-rose-500' : 'text-neutral-800'}`} />
                      </button>
                    </div>

                    <div className="flex-1 space-y-4 py-2">
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <button
                            id={`shop-list-title-${product.id}`}
                            onClick={() => setView('product-detail', { productId: product.id })}
                            className="text-sm uppercase tracking-wider font-semibold hover:opacity-70 cursor-pointer text-left"
                          >
                            {product.name}
                          </button>
                          <span className="text-sm font-semibold text-neutral-800">${product.price}</span>
                        </div>
                        <p className="text-[10px] uppercase text-neutral-400 font-semibold tracking-wider">
                          {product.categoryName} &bull; SKU: {product.sku}
                        </p>
                      </div>

                      <p className="text-xs text-neutral-500 font-light leading-relaxed max-w-xl">
                        {product.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 pt-2">
                        <button
                          id={`shop-list-add-${product.id}`}
                          onClick={() => addToCart(product, product.sizes[0] || 'M', product.colors[0], 1)}
                          className="px-6 py-2 bg-luxury-dark text-white hover:bg-neutral-800 text-[10px] font-semibold uppercase tracking-widest cursor-pointer transition-all flex items-center space-x-2"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </button>
                        <button
                          id={`shop-list-details-${product.id}`}
                          onClick={() => setView('product-detail', { productId: product.id })}
                          className="px-6 py-2 border border-neutral-300 hover:border-luxury-dark text-neutral-700 hover:text-luxury-dark text-[10px] font-semibold uppercase tracking-widest cursor-pointer transition-all"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
