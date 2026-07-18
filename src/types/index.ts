/**
 * AURA Apparel - Core TypeScript Domain Types
 */

export interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  sku: string;
  categoryId: string;
  categoryName?: string;
  images: string[];
  sizes: string[];
  colors: { name: string; hex: string }[];
  inventory: number;
  featured: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface CartItem {
  id: string; // CartItem entry unique id (combination of product_id + size + color)
  productId: string;
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: { name: string; hex: string };
}

export interface WishlistItem {
  productId: string;
  product: Product;
}

export interface Address {
  id: string;
  userId: string;
  type: 'billing' | 'shipping';
  fullName: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  priceAtPurchase: number;
  selectedSize: string;
  selectedColor: string;
}

export interface Order {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  totalAmount: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  promoCode: string | null;
  shippingAddress: Address;
  billingAddress: Address;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  createdAt: string;
  items?: OrderItem[];
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userFullName: string;
  userAvatarUrl: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}
