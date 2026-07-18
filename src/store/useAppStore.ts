import { create } from 'zustand';
import { Product, CartItem, Profile, Address, Order, Category, Review } from '../types';
import { LUXURY_PRODUCTS, LUXURY_CATEGORIES } from '../constants';
import { 
  getSupabaseClient, 
  isSupabaseConfigured,
  dbFetchCategories,
  dbFetchProducts,
  dbFetchCartItems,
  dbSaveCartItem,
  dbDeleteCartItem,
  dbClearCart,
  dbFetchWishlist,
  dbSaveWishlistItem,
  dbDeleteWishlistItem,
  dbFetchOrders,
  dbCreateOrder,
  dbFetchReviews,
  dbCreateReview,
  dbFetchAllOrders,
  dbUpdateOrderStatus,
  dbCreateProduct,
  dbUpdateProduct,
  dbDeleteProduct
} from '../lib/supabase';

export type ViewType = 'home' | 'shop' | 'product-detail' | 'cart' | 'wishlist' | 'profile' | 'admin' | 'checkout' | 'stylist';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

interface AppState {
  // Navigation & View Routing
  currentView: ViewType;
  selectedProductId: string | null;
  selectedCategorySlug: string | null;
  searchQuery: string;
  setView: (view: ViewType, payload?: { productId?: string; categorySlug?: string }) => void;
  selectedStylistTab: 'lookbook' | 'chat' | 'canvas' | 'couture' | 'runway';
  setSelectedStylistTab: (tab: 'lookbook' | 'chat' | 'canvas' | 'couture' | 'runway') => void;

  // Products & Categories (Dynamic Store)
  products: Product[];
  categories: Category[];
  isDataLoading: boolean;
  loadProductsAndCategories: () => Promise<void>;

  // Authentication
  currentUser: Profile | null;
  isLoggingIn: boolean;
  isSupabaseMode: boolean;
  isAuthInitialized: boolean;
  initializeAuth: () => Promise<void>;
  loadUserData: () => Promise<void>;
  setCurrentUser: (user: Profile | null) => void;
  login: (email: string, password?: string) => Promise<void>;
  signUp: (email: string, password?: string, fullName?: string) => Promise<void>;
  logout: () => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, size: string, color: { name: string; hex: string }, quantity?: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  updateCartQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  cartTotal: () => number;
  cartItemsCount: () => number;

  // Wishlist
  wishlist: string[]; // List of product IDs
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;

  // Toasts
  toasts: ToastMessage[];
  addToast: (text: string, type?: 'success' | 'info' | 'error') => void;
  removeToast: (id: string) => void;

  // Orders
  orders: Order[];
  createOrderFromCart: (
    email: string,
    shippingAddress: any,
    billingAddress: any,
    subtotal: number,
    tax: number,
    shippingFee: number,
    totalAmount: number,
    preventRedirect?: boolean
  ) => Promise<Order | null>;
  addOrder: (order: Order, preventRedirect?: boolean) => void;

  // Reviews
  reviewsByProduct: Record<string, Review[]>;
  fetchReviews: (productId: string) => Promise<void>;
  submitReview: (productId: string, rating: number, comment: string) => Promise<boolean>;

  // Admin Operations
  adminAddProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'createdAt'>) => Promise<boolean>;
  adminUpdateProduct: (product: Product) => Promise<boolean>;
  adminDeleteProduct: (productId: string) => Promise<boolean>;
  adminFetchAllOrders: () => Promise<Order[]>;
  adminUpdateOrderStatus: (orderId: string, status: Order['status']) => Promise<boolean>;

  // Couture Design Lab Custom Product Registry
  addCustomCoutureProduct: (product: Product) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Navigation
  currentView: 'home',
  selectedProductId: null,
  selectedCategorySlug: null,
  searchQuery: '',
  setView: (view, payload) => set({
    currentView: view,
    selectedProductId: payload?.productId || null,
    selectedCategorySlug: payload?.categorySlug || null,
  }),
  selectedStylistTab: 'lookbook',
  setSelectedStylistTab: (tab) => set({ selectedStylistTab: tab }),

  // Dynamic products & categories list
  products: (() => {
    const stored = localStorage.getItem('aura_products');
    if (stored) {
      try { return JSON.parse(stored); } catch { return LUXURY_PRODUCTS; }
    }
    return LUXURY_PRODUCTS;
  })(),
  categories: LUXURY_CATEGORIES,
  isDataLoading: false,
  loadProductsAndCategories: async () => {
    if (!isSupabaseConfigured) return;
    set({ isDataLoading: true });
    try {
      const dbCats = await dbFetchCategories();
      const dbProds = await dbFetchProducts();
      
      if (dbCats && dbCats.length > 0) {
        set({ categories: dbCats });
      }
      if (dbProds && dbProds.length > 0) {
        set({ products: dbProds });
      }
    } catch (err) {
      console.error('Error loading static products and categories from Supabase:', err);
    } finally {
      set({ isDataLoading: false });
    }
  },

  // Authentication
  isSupabaseMode: isSupabaseConfigured,
  isAuthInitialized: false,
  initializeAuth: async () => {
    if (get().isAuthInitialized) return;

    // Load products and categories from DB if available
    await get().loadProductsAndCategories();

    const supabase = getSupabaseClient();
    if (!supabase) {
      set({ isAuthInitialized: true });
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const p: Profile = {
          id: session.user.id,
          email: session.user.email || '',
          fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.fullName || session.user.email?.split('@')[0].toUpperCase() || 'Member',
          avatarUrl: session.user.user_metadata?.avatar_url || null,
          createdAt: session.user.created_at,
          updatedAt: session.user.updated_at || session.user.created_at,
        };
        set({ currentUser: p });
        // Retrieve cloud cart, wishlist, and past orders
        await get().loadUserData();
      } else {
        // Only clear if we were in supabase mode and had a stale user
        if (isSupabaseConfigured) {
          set({ currentUser: null });
        }
      }
    } catch (e) {
      console.error('Error fetching Supabase session:', e);
    }

    // Subscribe to real-time auth changes
    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const p: Profile = {
          id: session.user.id,
          email: session.user.email || '',
          fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.fullName || session.user.email?.split('@')[0].toUpperCase() || 'Member',
          avatarUrl: session.user.user_metadata?.avatar_url || null,
          createdAt: session.user.created_at,
          updatedAt: session.user.updated_at || session.user.created_at,
        };
        set({ currentUser: p });
        await get().loadUserData();
      } else {
        set({ currentUser: null, cart: [], wishlist: [], orders: [] });
      }
    });

    set({ isAuthInitialized: true });
  },

  loadUserData: async () => {
    const user = get().currentUser;
    if (!user || !isSupabaseConfigured) return;

    try {
      // 1. Fetch Cart Items
      const dbCart = await dbFetchCartItems(user.id);
      if (dbCart) {
        set({ cart: dbCart });
      }

      // 2. Fetch Wishlist Items
      const dbWish = await dbFetchWishlist(user.id);
      if (dbWish) {
        set({ wishlist: dbWish.map(w => w.productId) });
      }

      // 3. Fetch Orders History
      const dbOrds = await dbFetchOrders(user.id);
      if (dbOrds) {
        set({ orders: dbOrds });
      }
    } catch (e) {
      console.error('Error loading user database records:', e);
    }
  },

  currentUser: (() => {
    const stored = localStorage.getItem('aura_user');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    // Return a default sandbox profile ONLY if Supabase is NOT configured
    if (!isSupabaseConfigured) {
      return {
        id: 'usr-101',
        email: 'behrozgichki9@gmail.com',
        fullName: 'Behroz Gichki',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
        createdAt: '2026-07-17',
        updatedAt: '2026-07-17',
      };
    }
    return null;
  })(),
  isLoggingIn: false,
  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem('aura_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('aura_user');
    }
    set({ currentUser: user });
  },
  login: async (email, password) => {
    set({ isLoggingIn: true });
    const supabase = getSupabaseClient();
    
    if (supabase && password) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        
        if (data.user) {
          const p: Profile = {
            id: data.user.id,
            email: data.user.email || '',
            fullName: data.user.user_metadata?.full_name || data.user.user_metadata?.fullName || data.user.email?.split('@')[0].toUpperCase() || 'Member',
            avatarUrl: data.user.user_metadata?.avatar_url || null,
            createdAt: data.user.created_at,
            updatedAt: data.user.updated_at || data.user.created_at,
          };
          set({ currentUser: p });
          get().addToast(`Authenticated successfully as ${email}`, 'success');
          set({ currentView: 'home' });
          await get().loadUserData();
        }
      } catch (error: any) {
        get().addToast(error.message || 'Authentication failed', 'error');
      } finally {
        set({ isLoggingIn: false });
      }
      return;
    }

    // Sandbox/Mock Fallback Mode (No password required or Supabase unconfigured)
    await new Promise((resolve) => setTimeout(resolve, 800));
    const mockProfile: Profile = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      email: email,
      fullName: email.split('@')[0].toUpperCase(),
      avatarUrl: null,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    get().setCurrentUser(mockProfile);
    get().addToast(`Logged in successfully as ${email} (Sandbox Mode)`, 'success');
    set({ isLoggingIn: false, currentView: 'home' });
  },
  signUp: async (email, password, fullName) => {
    set({ isLoggingIn: true });
    const supabase = getSupabaseClient();

    if (supabase && password) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              fullName: fullName,
            }
          }
        });
        if (error) throw error;

        if (data.user) {
          const p: Profile = {
            id: data.user.id,
            email: data.user.email || '',
            fullName: data.user.user_metadata?.full_name || data.user.user_metadata?.fullName || fullName || 'Member',
            avatarUrl: data.user.user_metadata?.avatar_url || null,
            createdAt: data.user.created_at,
            updatedAt: data.user.updated_at || data.user.created_at,
          };

          // If session is immediately returned
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            set({ currentUser: p });
            get().addToast('Account registered and signed in successfully!', 'success');
            set({ currentView: 'home' });
            await get().loadUserData();
          } else {
            get().addToast('Registration successful! Please verify your email inbox.', 'info');
            set({ currentView: 'profile' });
          }
        }
      } catch (error: any) {
        get().addToast(error.message || 'Registration failed', 'error');
      } finally {
        set({ isLoggingIn: false });
      }
      return;
    }

    // Sandbox/Mock Fallback Mode
    await new Promise((resolve) => setTimeout(resolve, 800));
    const mockProfile: Profile = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      email: email,
      fullName: fullName || email.split('@')[0].toUpperCase(),
      avatarUrl: null,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    get().setCurrentUser(mockProfile);
    get().addToast('Account created! Welcome to AURA Studio (Sandbox Mode).', 'success');
    set({ isLoggingIn: false, currentView: 'home' });
  },
  logout: async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error('Error signing out of Supabase:', e);
      }
    }
    get().setCurrentUser(null);
    set({ cart: [], wishlist: [], orders: [] });
    get().addToast('Logged out successfully', 'info');
    set({ currentView: 'home' });
  },

  // Cart Store (synced with localStorage/Supabase)
  cart: (() => {
    const stored = localStorage.getItem('aura_cart');
    if (stored) {
      try { return JSON.parse(stored); } catch { return []; }
    }
    return [];
  })(),
  addToCart: async (product, size, color, quantity = 1) => {
    const user = get().currentUser;
    const currentCart = get().cart;
    const cartItemId = `${product.id}-${size}-${color.name.replace(/\s+/g, '-').toLowerCase()}`;
    const existingIndex = currentCart.findIndex((item) => item.id === cartItemId);

    let updatedCart: CartItem[];
    let finalQty = quantity;

    if (existingIndex > -1) {
      updatedCart = [...currentCart];
      updatedCart[existingIndex].quantity += quantity;
      finalQty = updatedCart[existingIndex].quantity;
    } else {
      const newItem: CartItem = {
        id: cartItemId,
        productId: product.id,
        product,
        quantity,
        selectedSize: size,
        selectedColor: color,
      };
      updatedCart = [...currentCart, newItem];
    }

    if (isSupabaseConfigured && user) {
      const success = await dbSaveCartItem(user.id, product.id, size, color.name, finalQty);
      if (success) {
        const dbCart = await dbFetchCartItems(user.id);
        if (dbCart) {
          set({ cart: dbCart });
        }
      } else {
        set({ cart: updatedCart });
      }
    } else {
      localStorage.setItem('aura_cart', JSON.stringify(updatedCart));
      set({ cart: updatedCart });
    }

    get().addToast(`Added ${product.name} (${size}) to bag`, 'success');
  },
  removeFromCart: async (cartItemId) => {
    const user = get().currentUser;
    const targetItem = get().cart.find(it => it.id === cartItemId);
    const updatedCart = get().cart.filter((item) => item.id !== cartItemId);

    if (isSupabaseConfigured && user && targetItem) {
      const success = await dbDeleteCartItem(
        user.id, 
        targetItem.productId, 
        targetItem.selectedSize, 
        targetItem.selectedColor.name
      );
      if (success) {
        set({ cart: updatedCart });
      }
    } else {
      localStorage.setItem('aura_cart', JSON.stringify(updatedCart));
      set({ cart: updatedCart });
    }

    get().addToast('Item removed from bag', 'info');
  },
  updateCartQuantity: async (cartItemId, quantity) => {
    if (quantity <= 0) {
      await get().removeFromCart(cartItemId);
      return;
    }
    const user = get().currentUser;
    const targetItem = get().cart.find(it => it.id === cartItemId);
    const updatedCart = get().cart.map((item) =>
      item.id === cartItemId ? { ...item, quantity } : item
    );

    if (isSupabaseConfigured && user && targetItem) {
      const success = await dbSaveCartItem(
        user.id, 
        targetItem.productId, 
        targetItem.selectedSize, 
        targetItem.selectedColor.name, 
        quantity
      );
      if (success) {
        set({ cart: updatedCart });
      }
    } else {
      localStorage.setItem('aura_cart', JSON.stringify(updatedCart));
      set({ cart: updatedCart });
    }
  },
  clearCart: async () => {
    const user = get().currentUser;
    if (isSupabaseConfigured && user) {
      await dbClearCart(user.id);
    } else {
      localStorage.removeItem('aura_cart');
    }
    set({ cart: [] });
  },
  cartTotal: () => {
    return get().cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  },
  cartItemsCount: () => {
    return get().cart.reduce((acc, item) => acc + item.quantity, 0);
  },

  // Wishlist Store (synced with localStorage/Supabase)
  wishlist: (() => {
    const stored = localStorage.getItem('aura_wishlist');
    if (stored) {
      try { return JSON.parse(stored); } catch { return []; }
    }
    return [];
  })(),
  toggleWishlist: async (productId) => {
    const user = get().currentUser;
    const currentList = get().wishlist;
    const exists = currentList.includes(productId);
    let updatedList: string[];

    const product = get().products.find((p) => p.id === productId) || LUXURY_PRODUCTS.find((p) => p.id === productId);

    if (exists) {
      updatedList = currentList.filter((id) => id !== productId);
      if (isSupabaseConfigured && user) {
        await dbDeleteWishlistItem(user.id, productId);
      }
      get().addToast(`${product?.name || 'Item'} removed from wishlist`, 'info');
    } else {
      updatedList = [...currentList, productId];
      if (isSupabaseConfigured && user) {
        await dbSaveWishlistItem(user.id, productId);
      }
      get().addToast(`Added ${product?.name || 'Item'} to wishlist`, 'success');
    }

    if (!isSupabaseConfigured || !user) {
      localStorage.setItem('aura_wishlist', JSON.stringify(updatedList));
    }
    set({ wishlist: updatedList });
  },
  isInWishlist: (productId) => {
    return get().wishlist.includes(productId);
  },

  // Toast System
  toasts: [],
  addToast: (text, type = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, text, type }],
    }));
    // Auto remove after 3s
    setTimeout(() => {
      get().removeToast(id);
    }, 3000);
  },
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  // Orders Store (synced with localStorage/Supabase)
  orders: (() => {
    const stored = localStorage.getItem('aura_orders');
    if (stored) {
      try { return JSON.parse(stored); } catch { return []; }
    }
    return [];
  })(),
  createOrderFromCart: async (email, shippingAddress, billingAddress, subtotal, tax, shippingFee, totalAmount, preventRedirect = false) => {
    const user = get().currentUser;
    const items = get().cart;
    let placedOrder: Order | null = null;

    if (isSupabaseConfigured) {
      const orderId = await dbCreateOrder(
        user?.id || null,
        email,
        shippingAddress,
        billingAddress,
        subtotal,
        tax,
        shippingFee,
        totalAmount,
        items
      );
      if (orderId) {
        placedOrder = {
          id: orderId,
          userId: user?.id || 'guest',
          status: 'pending',
          totalAmount,
          taxAmount: tax,
          shippingAmount: shippingFee,
          discountAmount: 0,
          promoCode: null,
          shippingAddress,
          billingAddress,
          paymentMethod: 'Credit Card',
          paymentStatus: 'paid',
          createdAt: new Date().toISOString(),
          items: items.map(it => ({
            id: it.id,
            orderId: orderId,
            productId: it.productId,
            productName: it.product.name,
            productImage: it.product.images[0],
            quantity: it.quantity,
            priceAtPurchase: it.product.price,
            selectedSize: it.selectedSize,
            selectedColor: it.selectedColor.name
          }))
        };

        get().addToast('Order placed successfully on cloud ledger!', 'success');
        await get().clearCart();
        if (user) {
          const dbOrds = await dbFetchOrders(user.id);
          if (dbOrds) set({ orders: dbOrds });
        } else {
          // Add to local state orders anyway
          set((state) => ({ orders: [placedOrder!, ...state.orders] }));
        }

        if (!preventRedirect) {
          set({ currentView: 'profile' });
        }
      } else {
        get().addToast('Error saving order. Placed locally instead.', 'error');
        const localOrder: Order = {
          id: 'ord-' + Math.floor(100000 + Math.random() * 900000),
          userId: user?.id || 'guest',
          status: 'pending',
          totalAmount,
          taxAmount: tax,
          shippingAmount: shippingFee,
          discountAmount: 0,
          promoCode: null,
          shippingAddress,
          billingAddress,
          paymentMethod: 'Credit Card',
          paymentStatus: 'paid',
          createdAt: new Date().toISOString(),
          items: items.map(it => ({
            id: it.id,
            orderId: '',
            productId: it.productId,
            productName: it.product.name,
            productImage: it.product.images[0],
            quantity: it.quantity,
            priceAtPurchase: it.product.price,
            selectedSize: it.selectedSize,
            selectedColor: it.selectedColor.name
          }))
        };
        get().addOrder(localOrder, preventRedirect);
        placedOrder = localOrder;
      }
    } else {
      const localOrder: Order = {
        id: 'ord-' + Math.floor(100000 + Math.random() * 900000),
        userId: user?.id || 'guest',
        status: 'pending',
        totalAmount,
        taxAmount: tax,
        shippingAmount: shippingFee,
        discountAmount: 0,
        promoCode: null,
        shippingAddress,
        billingAddress,
        paymentMethod: 'Credit Card',
        paymentStatus: 'paid',
        createdAt: new Date().toISOString(),
        items: items.map(it => ({
          id: it.id,
          orderId: '',
          productId: it.productId,
          productName: it.product.name,
          productImage: it.product.images[0],
          quantity: it.quantity,
          priceAtPurchase: it.product.price,
          selectedSize: it.selectedSize,
          selectedColor: it.selectedColor.name
        }))
      };
      get().addOrder(localOrder, preventRedirect);
      placedOrder = localOrder;
    }
    return placedOrder;
  },
  addOrder: (order, preventRedirect = false) => {
    const updatedOrders = [order, ...get().orders];
    localStorage.setItem('aura_orders', JSON.stringify(updatedOrders));
    set({ orders: updatedOrders });
    get().addToast('Order placed successfully!', 'success');
    get().clearCart();
    if (!preventRedirect) {
      set({ currentView: 'profile' });
    }
  },

  // Reviews
  reviewsByProduct: {},
  fetchReviews: async (productId) => {
    if (!isSupabaseConfigured) return;
    try {
      const reviews = await dbFetchReviews(productId);
      set((state) => ({
        reviewsByProduct: {
          ...state.reviewsByProduct,
          [productId]: reviews
        }
      }));
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  },
  submitReview: async (productId, rating, comment) => {
    const user = get().currentUser;
    const authorName = user?.fullName || user?.email?.split('@')[0] || 'Anonymous';
    const userId = user?.id || null;

    if (isSupabaseConfigured) {
      try {
        const newReview = await dbCreateReview(productId, userId, authorName, rating, comment);
        if (newReview) {
          set((state) => {
            const currentReviews = state.reviewsByProduct[productId] || [];
            return {
              reviewsByProduct: {
                ...state.reviewsByProduct,
                [productId]: [newReview, ...currentReviews]
              }
            };
          });
          get().addToast('Review submitted successfully!', 'success');
          return true;
        }
      } catch (err) {
        console.error('Error submitting review:', err);
        get().addToast('Failed to submit review.', 'error');
        return false;
      }
    } else {
      // Mock local storage fallback for Sandbox
      const mockReview: Review = {
        id: 'rev-mock-' + Math.floor(Math.random() * 1000000),
        productId,
        userId: userId || 'mock-user',
        userFullName: authorName,
        userAvatarUrl: user?.avatarUrl || null,
        rating,
        comment,
        createdAt: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
      };
      set((state) => {
        const currentReviews = state.reviewsByProduct[productId] || [];
        return {
          reviewsByProduct: {
            ...state.reviewsByProduct,
            [productId]: [mockReview, ...currentReviews]
          }
        };
      });
      get().addToast('Review submitted locally (Sandbox Fallback)!', 'success');
      return true;
    }
    return false;
  },

  // Admin Operations
  adminAddProduct: async (productData) => {
    let success = false;
    let newId = 'prod-' + Math.floor(1000 + Math.random() * 9000);

    if (isSupabaseConfigured) {
      const createdId = await dbCreateProduct(productData);
      if (createdId) {
        newId = createdId;
        success = true;
      }
    }

    const newProduct: Product = {
      ...productData,
      id: newId,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString()
    };

    const updatedProducts = [newProduct, ...get().products];
    set({ products: updatedProducts });
    localStorage.setItem('aura_products', JSON.stringify(updatedProducts));
    
    get().addToast(
      isSupabaseConfigured && success
        ? 'Product published successfully to cloud ledger!'
        : 'Product created successfully in Sandbox ledger!',
      'success'
    );
    return true;
  },

  adminUpdateProduct: async (product) => {
    let success = false;
    if (isSupabaseConfigured) {
      success = await dbUpdateProduct(product);
    }

    const updatedProducts = get().products.map((p) => (p.id === product.id ? product : p));
    set({ products: updatedProducts });
    localStorage.setItem('aura_products', JSON.stringify(updatedProducts));

    get().addToast(
      isSupabaseConfigured && success
        ? 'Product updated successfully on cloud ledger!'
        : 'Product updated successfully in Sandbox ledger!',
      'success'
    );
    return true;
  },

  adminDeleteProduct: async (productId) => {
    let success = false;
    if (isSupabaseConfigured) {
      success = await dbDeleteProduct(productId);
    }

    const updatedProducts = get().products.filter((p) => p.id !== productId);
    set({ products: updatedProducts });
    localStorage.setItem('aura_products', JSON.stringify(updatedProducts));

    get().addToast(
      isSupabaseConfigured && success
        ? 'Product removed successfully from cloud ledger!'
        : 'Product removed successfully from Sandbox ledger!',
      'success'
    );
    return true;
  },

  adminFetchAllOrders: async () => {
    if (isSupabaseConfigured) {
      try {
        const dbOrders = await dbFetchAllOrders();
        set({ orders: dbOrders });
        return dbOrders;
      } catch (err) {
        console.error('Error in adminFetchAllOrders:', err);
      }
    }
    return get().orders;
  },

  adminUpdateOrderStatus: async (orderId, status) => {
    let success = false;
    if (isSupabaseConfigured) {
      success = await dbUpdateOrderStatus(orderId, status);
    }

    const updatedOrders = get().orders.map((ord) => 
      ord.id === orderId ? { ...ord, status } : ord
    );
    set({ orders: updatedOrders });
    localStorage.setItem('aura_orders', JSON.stringify(updatedOrders));

    get().addToast(`Order ${orderId} status set to ${status.toUpperCase()}!`, 'success');
    return true;
  },

  addCustomCoutureProduct: (product) => {
    const updatedProducts = [product, ...get().products];
    set({ products: updatedProducts });
    localStorage.setItem('aura_products', JSON.stringify(updatedProducts));
  }
}));
