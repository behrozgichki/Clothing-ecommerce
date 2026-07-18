/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';
import { Category, Product, CartItem, WishlistItem, Order, OrderItem, Review } from '../types';

// Retrieve values with support for multiple conventions safely without throwing TypeErrors
const metaEnv = (import.meta && (import.meta as any).env) || {};
const supabaseUrl = metaEnv.VITE_SUPABASE_URL || metaEnv.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = metaEnv.VITE_SUPABASE_ANON_KEY || metaEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Verify that the retrieved environment variables are valid, and not the default instructions placeholders
export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('your-project') && 
  !supabaseAnonKey.includes('your-anon-public-key') &&
  !supabaseAnonKey.includes('your-anon')
);

let supabaseClientInstance: any = null;

export function getSupabaseClient(): any {
  if (!isSupabaseConfigured) {
    return null;
  }
  if (!supabaseClientInstance) {
    supabaseClientInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      }
    });
  }
  return supabaseClientInstance;
}

// =-------------------------------------------------------------------
// DATABASE QUERY & CRUD MAPPERS
// =-------------------------------------------------------------------

/**
 * Maps a database product row to the frontend Product interface
 */
function mapDbProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    price: Number(row.price),
    compareAtPrice: row.compare_at_price ? Number(row.compare_at_price) : null,
    sku: row.sku || '',
    categoryId: row.category_id || '',
    images: Array.isArray(row.images) ? row.images : [],
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    colors: Array.isArray(row.colors) ? row.colors : [],
    inventory: Number(row.inventory || 0),
    featured: Boolean(row.featured),
    rating: Number(row.rating || 5),
    reviewCount: Number(row.review_count || 0),
    createdAt: row.created_at || new Date().toISOString()
  };
}

/**
 * Maps a database category row to the frontend Category interface
 */
function mapDbCategory(row: any): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || null,
    imageUrl: row.image_url || null
  };
}

// --------------------------------------------------------------------
// Product & Category Fetchers
// --------------------------------------------------------------------

export async function dbFetchCategories(): Promise<Category[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    if (error) throw error;
    return (data || []).map(mapDbCategory);
  } catch (err) {
    console.error('Error fetching categories from database:', err);
    return [];
  }
}

export async function dbFetchProducts(): Promise<Product[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapDbProduct);
  } catch (err) {
    console.error('Error fetching products from database:', err);
    return [];
  }
}

// --------------------------------------------------------------------
// Cart Operations
// --------------------------------------------------------------------

export async function dbFetchCartItems(userId: string): Promise<CartItem[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, product:products(*)')
      .eq('user_id', userId);
    if (error) throw error;

    return (data || []).map((row: any) => {
      const prod = mapDbProduct(row.product);
      const selectedColorHex = prod.colors.find(c => c.name === row.color)?.hex || '#000000';
      return {
        id: row.id,
        productId: row.product_id,
        product: prod,
        quantity: row.quantity,
        selectedSize: row.size,
        selectedColor: { name: row.color, hex: selectedColorHex }
      };
    });
  } catch (err) {
    console.error('Error fetching cart items:', err);
    return [];
  }
}

export async function dbSaveCartItem(
  userId: string,
  productId: string,
  size: string,
  colorName: string,
  quantity: number
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('cart_items')
      .upsert({
        user_id: userId,
        product_id: productId,
        size,
        color: colorName,
        quantity
      }, {
        onConflict: 'user_id,product_id,size,color'
      });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error saving cart item:', err);
    return false;
  }
}

export async function dbDeleteCartItem(
  userId: string,
  productId: string,
  size: string,
  colorName: string
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', userId)
      .eq('product_id', productId)
      .eq('size', size)
      .eq('color', colorName);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error deleting cart item:', err);
    return false;
  }
}

export async function dbClearCart(userId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', userId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error clearing cart:', err);
    return false;
  }
}

// --------------------------------------------------------------------
// Wishlist Operations
// --------------------------------------------------------------------

export async function dbFetchWishlist(userId: string): Promise<WishlistItem[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('wishlist_items')
      .select('*, product:products(*)')
      .eq('user_id', userId);
    if (error) throw error;

    return (data || []).map((row: any) => ({
      productId: row.product_id,
      product: mapDbProduct(row.product)
    }));
  } catch (err) {
    console.error('Error fetching wishlist:', err);
    return [];
  }
}

export async function dbSaveWishlistItem(userId: string, productId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('wishlist_items')
      .upsert({
        user_id: userId,
        product_id: productId
      }, {
        onConflict: 'user_id,product_id'
      });
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error saving wishlist item:', err);
    return false;
  }
}

export async function dbDeleteWishlistItem(userId: string, productId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('wishlist_items')
      .delete()
      .eq('user_id', userId)
      .eq('product_id', productId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error deleting wishlist item:', err);
    return false;
  }
}

// --------------------------------------------------------------------
// Orders Operations
// --------------------------------------------------------------------

export async function dbFetchOrders(userId: string): Promise<Order[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;

    return (data || []).map((ord: any) => {
      const items: OrderItem[] = (ord.order_items || []).map((it: any) => ({
        id: it.id,
        orderId: it.order_id,
        productId: it.product_id || '',
        productName: it.product_name,
        productImage: it.product_image,
        quantity: Number(it.quantity),
        priceAtPurchase: Number(it.price),
        selectedSize: it.size,
        selectedColor: it.color
      }));

      return {
        id: ord.id,
        userId: ord.user_id,
        status: ord.status.toLowerCase() as any,
        totalAmount: Number(ord.total_amount),
        taxAmount: Number(ord.tax),
        shippingAmount: Number(ord.shipping_fee),
        discountAmount: 0,
        promoCode: null,
        shippingAddress: ord.shipping_address,
        billingAddress: ord.billing_address,
        paymentMethod: 'Credit Card',
        paymentStatus: 'paid',
        createdAt: ord.created_at,
        items
      };
    });
  } catch (err) {
    console.error('Error fetching orders:', err);
    return [];
  }
}

export async function dbCreateOrder(
  userId: string | null,
  email: string,
  shippingAddress: any,
  billingAddress: any,
  subtotal: number,
  tax: number,
  shippingFee: number,
  totalAmount: number,
  items: CartItem[]
): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const orderId = 'ord-' + Math.floor(100000 + Math.random() * 900000);
    
    // 1. Insert parent order
    const { error: orderError } = await supabase
      .from('orders')
      .insert({
        id: orderId,
        user_id: userId,
        email,
        shipping_address: shippingAddress,
        billing_address: billingAddress,
        subtotal,
        tax,
        shipping_fee: shippingFee,
        total_amount: totalAmount,
        status: 'Pending'
      });
    if (orderError) throw orderError;

    // 2. Insert child items
    const childItems = items.map(it => ({
      order_id: orderId,
      product_id: it.productId,
      product_name: it.product.name,
      product_image: it.product.images[0],
      size: it.selectedSize,
      color: it.selectedColor.name,
      price: it.product.price,
      quantity: it.quantity
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(childItems);
    if (itemsError) throw itemsError;

    return orderId;
  } catch (err) {
    console.error('Error creating database order:', err);
    return null;
  }
}

// --------------------------------------------------------------------
// Reviews Operations
// --------------------------------------------------------------------

export async function dbFetchReviews(productId: string): Promise<Review[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, profiles(full_name, avatar_url)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });
    if (error) throw error;

    return (data || []).map((rev: any) => ({
      id: rev.id,
      productId: rev.product_id,
      userId: rev.user_id,
      userFullName: rev.profiles?.full_name || rev.author,
      userAvatarUrl: rev.profiles?.avatar_url || null,
      rating: rev.rating,
      comment: rev.comment,
      createdAt: rev.created_at || rev.date,
    }));
  } catch (err) {
    console.error('Error fetching reviews:', err);
    return [];
  }
}

export async function dbCreateReview(
  productId: string,
  userId: string | null,
  author: string,
  rating: number,
  comment: string
): Promise<Review | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        product_id: productId,
        user_id: userId,
        author,
        rating,
        comment,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
      })
      .select('*, profiles(full_name, avatar_url)')
      .single();
    if (error) throw error;

    return {
      id: data.id,
      productId: data.product_id,
      userId: data.user_id,
      userFullName: data.profiles?.full_name || data.author,
      userAvatarUrl: data.profiles?.avatar_url || null,
      rating: data.rating,
      comment: data.comment,
      createdAt: data.created_at || data.date,
    };
  } catch (err) {
    console.error('Error creating review:', err);
    return null;
  }
}

// --------------------------------------------------------------------
// Admin Operations
// --------------------------------------------------------------------

export async function dbFetchAllOrders(): Promise<Order[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    if (error) throw error;

    return (data || []).map((ord: any) => {
      const items: OrderItem[] = (ord.order_items || []).map((it: any) => ({
        id: it.id,
        orderId: it.order_id,
        productId: it.product_id || '',
        productName: it.product_name,
        productImage: it.product_image,
        quantity: Number(it.quantity),
        priceAtPurchase: Number(it.price),
        selectedSize: it.size,
        selectedColor: it.color
      }));

      return {
        id: ord.id,
        userId: ord.user_id || 'guest',
        status: ord.status.toLowerCase() as any,
        totalAmount: Number(ord.total_amount),
        taxAmount: Number(ord.tax),
        shippingAmount: Number(ord.shipping_fee),
        discountAmount: 0,
        promoCode: null,
        shippingAddress: ord.shipping_address,
        billingAddress: ord.billing_address,
        paymentMethod: 'Credit Card',
        paymentStatus: 'paid',
        createdAt: ord.created_at,
        items
      };
    });
  } catch (err) {
    console.error('Error fetching all orders for admin:', err);
    return [];
  }
}

export async function dbUpdateOrderStatus(orderId: string, status: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const dbStatus = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
    const { error } = await supabase
      .from('orders')
      .update({ status: dbStatus })
      .eq('id', orderId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error updating order status:', err);
    return false;
  }
}

export async function dbCreateProduct(
  product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'createdAt'>
): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const id = 'prod-' + Math.floor(1000 + Math.random() * 9000);
    const { error } = await supabase
      .from('products')
      .insert({
        id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        compare_at_price: product.compareAtPrice,
        sku: product.sku,
        category_id: product.categoryId,
        images: product.images,
        sizes: product.sizes,
        colors: product.colors,
        inventory: product.inventory,
        featured: product.featured,
        rating: 5.0,
        review_count: 0
      });
    if (error) throw error;
    return id;
  } catch (err) {
    console.error('Error creating product in DB:', err);
    return null;
  }
}

export async function dbUpdateProduct(product: Product): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('products')
      .update({
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        compare_at_price: product.compareAtPrice,
        sku: product.sku,
        category_id: product.categoryId,
        images: product.images,
        sizes: product.sizes,
        colors: product.colors,
        inventory: product.inventory,
        featured: product.featured
      })
      .eq('id', product.id);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error updating product in DB:', err);
    return false;
  }
}

export async function dbDeleteProduct(productId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error deleting product from DB:', err);
    return false;
  }
}

