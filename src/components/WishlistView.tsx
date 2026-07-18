import { useAppStore } from '../store/useAppStore';
import { LUXURY_PRODUCTS } from '../constants';
import { ShoppingBag, Heart, Trash2 } from 'lucide-react';

export default function WishlistView() {
  const { wishlist, toggleWishlist, addToCart, setView } = useAppStore();

  const savedProducts = LUXURY_PRODUCTS.filter((product) => wishlist.includes(product.id));

  if (savedProducts.length === 0) {
    return (
      <div id="wishlist-empty-state" className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4 font-sans">
        <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-400">
          <Heart className="w-6 h-6 stroke-[1.5]" />
        </div>
        <h2 className="luxury-title text-2xl font-light text-neutral-400">Your wishlist is empty</h2>
        <p className="text-xs text-neutral-400 font-light max-w-sm mx-auto leading-relaxed">
          Keep track of your favorite luxury pieces by saving them here. Click the heart icon on any product page to build your custom season catalog.
        </p>
        <button
          id="wishlist-empty-shop-now"
          onClick={() => setView('shop')}
          className="px-8 py-3 bg-luxury-dark text-white text-xs font-semibold uppercase tracking-widest cursor-pointer hover:bg-neutral-800"
        >
          Explore Catalog
        </button>
      </div>
    );
  }

  return (
    <div id="wishlist-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <h1 className="luxury-title text-3xl font-light text-luxury-dark mb-10 border-b border-black/10 pb-4">
        Your Wishlist Collection
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {savedProducts.map((product) => (
          <div key={product.id} id={`wishlist-card-${product.id}`} className="group flex flex-col space-y-4 relative">
            <div className="aspect-[3/4] overflow-hidden bg-neutral-50 relative">
              <img
                src={product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover select-none cursor-pointer group-hover:scale-102 transition-transform duration-700 ease-out"
                onClick={() => setView('product-detail', { productId: product.id })}
                referrerPolicy="no-referrer"
              />
              {/* Delete Button */}
              <button
                id={`wishlist-remove-${product.id}`}
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm p-1.5 hover:bg-white cursor-pointer shadow-sm"
                title="Remove from Wishlist"
              >
                <Trash2 className="w-3.5 h-3.5 text-neutral-500 hover:text-rose-600" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between items-start gap-4">
                  <button
                    id={`wishlist-item-title-${product.id}`}
                    onClick={() => setView('product-detail', { productId: product.id })}
                    className="text-xs uppercase tracking-wider font-sans font-medium hover:opacity-70 text-left cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <span className="text-xs font-sans font-medium text-neutral-800">${product.price}</span>
                </div>
                <p className="text-[10px] text-neutral-400 font-light tracking-wide">
                  {product.categoryName}
                </p>
              </div>

              <button
                id={`wishlist-item-move-bag-${product.id}`}
                onClick={() => {
                  addToCart(product, product.sizes[0] || 'M', product.colors[0], 1);
                  toggleWishlist(product.id);
                }}
                className="w-full py-2 bg-luxury-dark hover:bg-neutral-800 text-white text-[10px] uppercase font-semibold tracking-widest cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Move to Bag</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
