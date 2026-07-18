import { useAppStore } from '../store/useAppStore';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartView() {
  const { cart, cartTotal, updateCartQuantity, removeFromCart, setView } = useAppStore();

  const total = cartTotal();
  const shipping = total > 200 ? 0 : 15;
  const tax = Math.round(total * 0.08 * 100) / 100;
  const grandTotal = total + shipping + tax;

  if (cart.length === 0) {
    return (
      <div id="cart-empty-state" className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4 font-sans">
        <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-400">
          <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
        </div>
        <h2 className="luxury-title text-2xl font-light text-neutral-400">Your bag is empty</h2>
        <p className="text-xs text-neutral-400 font-light max-w-sm mx-auto leading-relaxed">
          Looks like you haven't added any luxury garments to your bag yet. Browse our collections to find your perfect pieces.
        </p>
        <button
          id="cart-empty-shop-now"
          onClick={() => setView('shop')}
          className="px-8 py-3 bg-luxury-dark text-white text-xs font-semibold uppercase tracking-widest cursor-pointer hover:bg-neutral-800"
        >
          Shop Collections
        </button>
      </div>
    );
  }

  return (
    <div id="cart-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <h1 className="luxury-title text-3xl font-light text-luxury-dark mb-10 border-b border-black/10 pb-4">
        Your Shopping Bag
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Cart items listing (8 columns) */}
        <div className="lg:col-span-8 space-y-6">
          {cart.map((item) => (
            <div
              key={item.id}
              id={`cart-row-${item.id}`}
              className="flex gap-4 sm:gap-6 border-b border-black/10 pb-6 items-start relative"
            >
              {/* Product Thumbnail */}
              <div className="aspect-[3/4] w-24 sm:w-32 bg-neutral-50 shrink-0 overflow-hidden border border-black/10">
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-full h-full object-cover select-none cursor-pointer"
                  onClick={() => setView('product-detail', { productId: item.product.id })}
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Product Details */}
              <div className="flex-1 space-y-3 py-1">
                <div className="flex justify-between items-start">
                  <div>
                    <button
                      id={`cart-item-title-link-${item.id}`}
                      onClick={() => setView('product-detail', { productId: item.product.id })}
                      className="text-xs sm:text-sm uppercase tracking-wider font-semibold hover:opacity-70 text-left cursor-pointer"
                    >
                      {item.product.name}
                    </button>
                    <p className="text-[10px] text-neutral-400 font-semibold tracking-wide uppercase pt-1">
                      Size: {item.selectedSize} &bull; Color: {item.selectedColor.name}
                    </p>
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 shrink-0">${item.product.price}</span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  {/* Quantity manager */}
                  <div className="flex items-center border border-neutral-200 h-8 select-none">
                    <button
                      id={`cart-item-qty-minus-${item.id}`}
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-full flex items-center justify-center hover:bg-neutral-50 cursor-pointer text-xs"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-semibold text-luxury-dark">{item.quantity}</span>
                    <button
                      id={`cart-item-qty-plus-${item.id}`}
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-full flex items-center justify-center hover:bg-neutral-50 cursor-pointer text-xs"
                    >
                      +
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    id={`cart-item-remove-btn-${item.id}`}
                    onClick={() => removeFromCart(item.id)}
                    className="text-neutral-400 hover:text-rose-600 transition-colors cursor-pointer p-1.5"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4 stroke-[1.5]" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Cart pricing summary card (4 columns) */}
        <div className="lg:col-span-4 bg-luxury-beige border border-black/10 p-6 space-y-6">
          <h3 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 border-b border-black/10 pb-3">
            Order Summary
          </h3>

          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between text-neutral-500 font-light">
              <span>Subtotal</span>
              <span>${total}</span>
            </div>
            <div className="flex justify-between text-neutral-500 font-light">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Complimentary' : `$${shipping}`}</span>
            </div>
            <div className="flex justify-between text-neutral-500 font-light">
              <span>Estimated Tax (8%)</span>
              <span>${tax}</span>
            </div>
            <div className="flex justify-between text-luxury-dark font-bold border-t border-black/10 pt-3.5 text-sm">
              <span>Total Amount</span>
              <span>${grandTotal}</span>
            </div>
          </div>

          <button
            id="cart-checkout-button"
            onClick={() => setView('checkout')}
            className="w-full h-12 bg-luxury-dark hover:bg-neutral-800 text-white transition-colors text-xs font-semibold uppercase tracking-widest cursor-pointer flex items-center justify-center space-x-2"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <p className="text-[10px] text-center text-neutral-400 font-light leading-relaxed">
            By proceeding you agree to our sizing specifications, trace model conditions, and safe delivery guarantees.
          </p>
        </div>

      </div>
    </div>
  );
}
