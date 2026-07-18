import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { LUXURY_PRODUCTS } from '../constants';
import { Heart, ShoppingBag, ArrowLeft, Star, ShieldCheck, Truck, RefreshCcw, Send } from 'lucide-react';
import { motion } from 'motion/react';

export default function ProductDetailView() {
  const { 
    selectedProductId, 
    setView, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    products,
    reviewsByProduct,
    fetchReviews,
    submitReview,
    currentUser
  } = useAppStore();

  // Find the selected product, fallback to the first product if none selected
  const product = products.find((p) => p.id === selectedProductId) || products[0] || LUXURY_PRODUCTS[0];

  const [activeImage, setActiveImage] = useState(product.images[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'shipping' | 'reviews'>('details');

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    fetchReviews(product.id);
  }, [product.id, fetchReviews]);

  useEffect(() => {
    // Reset selections when active product changes
    setActiveImage(product.images[0]);
    setSelectedSize(product.sizes[0] || 'M');
    setSelectedColor(product.colors[0]);
    setQuantity(1);
  }, [product.id]);

  const isWish = isInWishlist(product.id);

  // Generate mock reviews for this product
  const mockReviews = [
    { id: 'rev-1', author: 'Alexandra K.', rating: 5, date: 'June 24, 2026', comment: 'Absolute perfection. The fabric has an incredibly heavy drape, and the color matches the editorial photos perfectly. True investment piece.' },
    { id: 'rev-2', author: 'Marcus V.', rating: 4.8, date: 'July 01, 2026', comment: 'Outstanding tailoring. The shoulder lining sits beautifully. Sized up slightly for a more relaxed aesthetic.' }
  ];

  const fetchedReviews = reviewsByProduct[product.id] || [];
  const activeReviews = [
    ...fetchedReviews.map(r => ({
      id: r.id,
      author: r.userFullName,
      rating: r.rating,
      date: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      comment: r.comment
    })),
    ...mockReviews
  ];

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingReview(true);
    const success = await submitReview(product.id, newRating, newComment);
    setIsSubmittingReview(false);

    if (success) {
      setNewComment('');
      setNewRating(5);
    }
  };

  return (
    <div id="product-detail-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans">
      
      {/* Back to Catalog */}
      <button
        id="detail-back-button"
        onClick={() => setView('shop')}
        className="flex items-center space-x-2 text-xs uppercase tracking-widest text-neutral-500 hover:text-luxury-dark mb-10 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
        <span>Back to Catalog</span>
      </button>

      {/* Main Detail Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
        
        {/* Left Column: Image Gallery (5 Columns) */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* Thumbnails list (md screens only) */}
          <div className="hidden md:flex md:flex-col gap-3 md:col-span-2">
            {product.images.map((img, index) => (
              <button
                key={index}
                id={`detail-thumb-${index}`}
                onClick={() => setActiveImage(img)}
                className={`aspect-[3/4] border overflow-hidden bg-neutral-50 cursor-pointer ${activeImage === img ? 'border-luxury-dark' : 'border-neutral-200 opacity-70 hover:opacity-100'}`}
              >
                <img src={img} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover select-none" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>

          {/* Active Big Image (Main display) */}
          <div className="md:col-span-10 aspect-[3/4] overflow-hidden bg-neutral-50 border border-black/10 relative group">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover select-none"
              referrerPolicy="no-referrer"
            />
            {/* Quick help hover info */}
            <div className="absolute inset-x-0 bottom-4 text-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <span className="bg-luxury-dark/85 backdrop-blur-sm text-white text-[9px] px-3 py-1.5 uppercase tracking-widest font-sans font-light">
                Fine Italian Garment Detail
              </span>
            </div>
          </div>

          {/* Thumbnails list row (sm screens only) */}
          <div className="flex md:hidden gap-2 overflow-x-auto pb-2">
            {product.images.map((img, index) => (
              <button
                key={index}
                id={`detail-thumb-mobile-${index}`}
                onClick={() => setActiveImage(img)}
                className={`w-16 h-20 border shrink-0 overflow-hidden bg-neutral-50 ${activeImage === img ? 'border-luxury-dark' : 'border-neutral-200'}`}
              >
                <img src={img} alt={`Thumbnail ${index}`} className="w-full h-full object-cover select-none" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>

        </div>

        {/* Right Column: Checkout Info (5 Columns) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Brand/Review Header */}
          <div className="space-y-2">
            <div className="flex items-center space-x-1">
              <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">
                AURA Studio
              </span>
              <span className="text-neutral-300">&bull;</span>
              <div className="flex items-center text-amber-500 text-xs">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500 mr-0.5" />
                <span className="font-semibold text-neutral-700">
                  {activeReviews.length > 0 
                    ? (activeReviews.reduce((sum, r) => sum + r.rating, 0) / activeReviews.length).toFixed(1) 
                    : product.rating}
                </span>
                <span className="text-neutral-400 font-light ml-1">({activeReviews.length} reviews)</span>
              </div>
            </div>
            <h1 className="luxury-title text-2xl sm:text-3.5xl text-luxury-dark tracking-wide font-light">
              {product.name}
            </h1>
            <p className="text-sm font-semibold text-neutral-800">
              {product.compareAtPrice ? (
                <span className="space-x-2">
                  <span className="text-rose-600">${product.price}</span>
                  <span className="text-neutral-400 line-through font-light">${product.compareAtPrice}</span>
                </span>
              ) : (
                <span>${product.price}</span>
              )}
            </p>
          </div>

          {/* Sizing & Colors selection */}
          <div className="space-y-6 pt-4 border-t border-black/10">
            
            {/* Color Selector */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-400">Color:</span>
                <span className="font-semibold text-luxury-dark">{selectedColor.name}</span>
              </div>
              <div className="flex space-x-3">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    id={`detail-color-${color.name.replace(/\s+/g, '-').toLowerCase()}`}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${selectedColor.name === color.name ? 'border-luxury-dark ring-2 ring-luxury-dark/10' : 'border-neutral-200 hover:border-neutral-400'}`}
                  >
                    <span className="w-6 h-6 rounded-full border border-neutral-200 block" style={{ backgroundColor: color.hex }} />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-400">Select Size:</span>
                <button className="text-[10px] uppercase font-bold text-neutral-400 border-b border-transparent hover:border-neutral-400 pb-0.5">
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    id={`detail-size-${size}`}
                    onClick={() => setSelectedSize(size)}
                    className={`border py-3 text-xs font-semibold uppercase transition-colors cursor-pointer text-center ${selectedSize === size ? 'border-luxury-dark bg-luxury-dark text-white' : 'border-neutral-200 text-neutral-600 hover:border-luxury-dark'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-2 text-xs text-neutral-400">
              <span>Quantity:</span>
              <div className="flex items-center border border-neutral-200 w-28 h-10 select-none">
                <button
                  id="detail-qty-minus"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-full flex items-center justify-center hover:bg-neutral-50 cursor-pointer font-medium"
                >
                  -
                </button>
                <span className="flex-1 text-center font-semibold text-luxury-dark">{quantity}</span>
                <button
                  id="detail-qty-plus"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-full flex items-center justify-center hover:bg-neutral-50 cursor-pointer font-medium"
                >
                  +
                </button>
              </div>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4 border-t border-black/10">
            <button
              id="detail-add-to-bag"
              onClick={() => addToCart(product, selectedSize, selectedColor, quantity)}
              className="flex-1 h-14 bg-luxury-dark text-white hover:bg-neutral-800 transition-colors text-xs font-semibold uppercase tracking-widest cursor-pointer flex items-center justify-center space-x-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Shopping Bag</span>
            </button>
            
            <button
              id="detail-wishlist-toggle"
              onClick={() => toggleWishlist(product.id)}
              className="w-14 h-14 border border-neutral-200 hover:border-luxury-dark flex items-center justify-center text-luxury-dark cursor-pointer transition-colors"
              title="Add to Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWish ? 'fill-rose-500 stroke-rose-500' : ''}`} />
            </button>
          </div>

          {/* Security details checklist */}
          <div className="space-y-3 pt-6 border-t border-black/10 text-[11px] text-neutral-500 font-light">
            <div className="flex items-center space-x-2.5">
              <Truck className="w-4 h-4 text-neutral-400" />
              <span>Complimentary Express Shipping on all items.</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <RefreshCcw className="w-4 h-4 text-neutral-400" />
              <span>Simple 30-day collection returns in original packaging.</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-neutral-400" />
              <span>Traceable organic cashmere and certified wool.</span>
            </div>
          </div>

        </div>

      </div>

      {/* Tabs segment: Description, Shipping details, and Reviews */}
      <div className="border-t border-black/10 pt-10">
        <div className="flex border-b border-black/10 mb-8 space-x-8 text-xs font-semibold uppercase tracking-wider text-neutral-400">
          <button
            id="tab-btn-details"
            onClick={() => setActiveTab('details')}
            className={`pb-3 border-b-2 cursor-pointer transition-colors ${activeTab === 'details' ? 'border-luxury-dark text-luxury-dark' : 'border-transparent hover:text-luxury-dark'}`}
          >
            Product Story
          </button>
          <button
            id="tab-btn-shipping"
            onClick={() => setActiveTab('shipping')}
            className={`pb-3 border-b-2 cursor-pointer transition-colors ${activeTab === 'shipping' ? 'border-luxury-dark text-luxury-dark' : 'border-transparent hover:text-luxury-dark'}`}
          >
            Sustain & Sizing
          </button>
          <button
            id="tab-btn-reviews"
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 border-b-2 cursor-pointer transition-colors ${activeTab === 'reviews' ? 'border-luxury-dark text-luxury-dark' : 'border-transparent hover:text-luxury-dark'}`}
          >
            Reviews ({activeReviews.length})
          </button>
        </div>

        <div className="text-xs text-neutral-600 font-light leading-relaxed max-w-3xl">
          {activeTab === 'details' && (
            <p className="whitespace-pre-line text-sm leading-relaxed">{product.description}</p>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-4">
              <p>
                Our fabrics are designed to age elegantly with use. To preserve garment structure: dry clean or cold hand-wash only with pH-neutral detergent, lay flat to dry, and iron on low setting under protective cotton cloth.
              </p>
              <p className="font-semibold text-neutral-700">Ethical Standards</p>
              <p>
                Certified by the Global Organic Textile Standard (GOTS) and the Responsible Wool Standard (RWS). Non-hazardous dye-processed with complete closed-loop waste filtering. Hand-knitted by generational craftspeople in Portugal and Northern Italy.
              </p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-8">
              {/* Write Review Form */}
              <div className="bg-neutral-50 p-6 border border-black/5">
                <h3 className="font-sans font-semibold text-xs uppercase tracking-widest text-luxury-dark mb-4">
                  Share Your Experience
                </h3>
                {currentUser ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] text-neutral-400 font-sans uppercase">Your Rating:</span>
                      <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewRating(star)}
                            className="text-amber-500 cursor-pointer hover:scale-110 transition-transform"
                          >
                            <Star className={`w-4 h-4 ${star <= newRating ? 'fill-amber-500' : 'text-neutral-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Describe the texture, drape, fit, and craftsmanship of this piece..."
                        rows={3}
                        required
                        className="w-full text-xs p-3 bg-white border border-neutral-200 focus:border-luxury-dark focus:ring-0 outline-none font-sans leading-relaxed resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="px-6 py-2.5 bg-luxury-dark text-white text-[10px] uppercase font-semibold tracking-widest cursor-pointer hover:bg-neutral-800 transition-colors disabled:bg-neutral-300 flex items-center space-x-1.5"
                    >
                      <span>{isSubmittingReview ? 'Publishing...' : 'Submit Review'}</span>
                      <Send className="w-3 h-3" />
                    </button>
                  </form>
                ) : (
                  <div className="py-2 text-center space-y-3">
                    <p className="text-xs text-neutral-400 font-light font-sans">
                      Only verified members can leave a review.
                    </p>
                    <button
                      type="button"
                      onClick={() => setView('profile')}
                      className="px-5 py-2 border border-luxury-dark text-luxury-dark text-[10px] uppercase font-semibold tracking-widest cursor-pointer hover:bg-luxury-dark hover:text-white transition-all"
                    >
                      Sign In to Review
                    </button>
                  </div>
                )}
              </div>

              {/* Review List */}
              <div className="space-y-6">
                {activeReviews.length === 0 ? (
                  <p className="text-neutral-400 text-xs font-light italic">No reviews yet for this product. Be the first to review!</p>
                ) : (
                  activeReviews.map((rev) => (
                    <div key={rev.id} className="border-b border-black/10 pb-5 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{rev.author}</span>
                        <span className="text-neutral-400 font-light font-sans">{rev.date}</span>
                      </div>
                      <div className="flex text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < Math.round(rev.rating) ? 'fill-amber-500' : 'text-neutral-200'}`} />
                        ))}
                      </div>
                      <p className="text-neutral-500 font-light pt-1">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
