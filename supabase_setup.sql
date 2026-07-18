-- ====================================================================
-- AURA APPAREL - POSTGRESQL / SUPABASE DATABASE SCHEMA
-- ====================================================================
-- This script provisions the structured schema for AURA Apparel.
-- Run this entire script in the SQL Editor of your Supabase Dashboard.

-- --------------------------------------------------------------------
-- 1. PROFILES (MAPPED TO SUPABASE AUTH.USERS)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Allow public read access to profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Allow individuals to update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- --------------------------------------------------------------------
-- AUTO-PROFILE TRIGGER ON USER SIGNUP
-- --------------------------------------------------------------------
-- This trigger automatically inserts a record into public.profiles
-- when a user registers on Supabase Auth.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'fullName', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_url', null)
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists, then create
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- --------------------------------------------------------------------
-- 2. CATEGORIES
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow public read access to categories" ON public.categories
  FOR SELECT USING (true);

-- --------------------------------------------------------------------
-- 3. PRODUCTS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  price NUMERIC NOT NULL,
  compare_at_price NUMERIC,
  sku TEXT,
  category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  images TEXT[] NOT NULL,
  sizes TEXT[] NOT NULL,
  colors JSONB NOT NULL, -- Array of { "name": "...", "hex": "..." }
  inventory INTEGER DEFAULT 0 NOT NULL,
  featured BOOLEAN DEFAULT false NOT NULL,
  rating NUMERIC DEFAULT 5.0 NOT NULL,
  review_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow public read access to products" ON public.products
  FOR SELECT USING (true);

-- --------------------------------------------------------------------
-- 4. CART ITEMS (PERSISTENT CLOUD BAG)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  quantity INTEGER DEFAULT 1 NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE (user_id, product_id, size, color)
);

-- Enable RLS
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow users to view their own cart items" ON public.cart_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert their own cart items" ON public.cart_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to update their own cart items" ON public.cart_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Allow users to delete their own cart items" ON public.cart_items
  FOR DELETE USING (auth.uid() = user_id);

-- --------------------------------------------------------------------
-- 5. WISHLIST ITEMS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE (user_id, product_id)
);

-- Enable RLS
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow users to view their own wishlist items" ON public.wishlist_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert their own wishlist items" ON public.wishlist_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to delete their own wishlist items" ON public.wishlist_items
  FOR DELETE USING (auth.uid() = user_id);

-- --------------------------------------------------------------------
-- 6. ORDERS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY, -- e.g., 'ord-123456789'
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  shipping_address JSONB NOT NULL,
  billing_address JSONB NOT NULL,
  subtotal NUMERIC NOT NULL,
  tax NUMERIC NOT NULL,
  shipping_fee NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  status TEXT DEFAULT 'Pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow users to view their own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR email = auth.email());

CREATE POLICY "Allow users to create their own orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- --------------------------------------------------------------------
-- 7. ORDER ITEMS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT NOT NULL,
  size TEXT NOT NULL,
  color TEXT NOT NULL,
  price NUMERIC NOT NULL,
  quantity INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow users to view their own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND (orders.user_id = auth.uid() OR orders.email = auth.email())
    )
  );

CREATE POLICY "Allow users to insert order items" ON public.order_items
  FOR INSERT WITH CHECK (true);

-- --------------------------------------------------------------------
-- 8. REVIEWS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow public read access to reviews" ON public.reviews
  FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to create reviews" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ====================================================================
-- SEED DATA - INITIAL CURATED COLLECTIONS & PRODUCTS
-- ====================================================================

-- Seed Categories
INSERT INTO public.categories (id, name, slug, description, image_url) VALUES
('cat-new-arrivals', 'New Arrivals', 'new-arrivals', 'Fresh editorial additions for the current season.', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80'),
('cat-womenswear', 'Womenswear', 'womenswear', 'Tailored jackets, pure wool knits, and silk essentials.', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80'),
('cat-menswear', 'Menswear', 'menswear', 'Minimalist shirts, structured trousers, and timeless coats.', 'https://images.unsplash.com/photo-1505022610485-0249ba5b3675?auto=format&fit=crop&w=800&q=80'),
('cat-accessories', 'Accessories', 'accessories', 'Fine leather goods, boots, and accent pieces.', 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url;

-- Seed Products
INSERT INTO public.products (id, name, slug, description, price, compare_at_price, sku, category_id, images, sizes, colors, inventory, featured, rating, review_count) VALUES
(
  'prod-001',
  'Oversized Cashmere Blend Coat',
  'oversized-cashmere-blend-coat',
  'Crafted from a luxurious wool-cashmere blend with a clean, unlined finish. An oversized silhouette with wide lapels, drop shoulders, and dual side welt pockets. Self-tie belted waist for optional definition. A timeless editorial layering masterpiece in warm oatmeal.',
  395,
  450,
  'CO-OCB-OAT-001',
  'cat-womenswear',
  ARRAY[
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  '[
    {"name": "Warm Oatmeal", "hex": "#EAE0D5"},
    {"name": "Midnight Charcoal", "hex": "#2B2D42"}
  ]'::jsonb,
  15,
  true,
  4.9,
  42
),
(
  'prod-002',
  'Tailored Merino Ribbed Sweater',
  'tailored-merino-ribbed-sweater',
  'Knitted from premium extrafine merino wool. Designed with a close-fitting high-neck silhouette, detailed with a delicate ribbed construction and elegant split cuffs. Breathable, thermal, and designed to wear effortlessly as a layer or on its own.',
  135,
  NULL,
  'SW-TMR-CRM-002',
  'cat-womenswear',
  ARRAY[
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY['XS', 'S', 'M', 'L'],
  '[
    {"name": "Alabaster Ivory", "hex": "#FDFBF7"},
    {"name": "Sage Green", "hex": "#A3B18A"}
  ]'::jsonb,
  24,
  true,
  4.8,
  29
),
(
  'prod-003',
  'Crisp Poplin Cotton Shirt',
  'crisp-poplin-cotton-shirt',
  'An essential tailored shirt made from crisp, organic cotton poplin. Featuring structured cuffs, a neat point collar, and a slightly curved hem. Ideal for corporate elegance or styled unbuttoned over a silk vest.',
  95,
  120,
  'SH-CPC-WHT-003',
  'cat-menswear',
  ARRAY[
    'https://images.unsplash.com/photo-1505022610485-0249ba5b3675?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY['S', 'M', 'L', 'XL'],
  '[
    {"name": "Optic White", "hex": "#FFFFFF"},
    {"name": "Sky Blue Ribbon", "hex": "#D0E1F9"}
  ]'::jsonb,
  30,
  true,
  4.7,
  56
),
(
  'prod-004',
  'Structured Linen-Blend Blazer',
  'structured-linen-blend-blazer',
  'Constructed from lightweight, breathable linen and cotton fibers. Features custom single-button front closure, clean notch lapels, structured shoulder padding, and double back vents. Effortless Parisian tailored look.',
  245,
  NULL,
  'BL-SLB-SND-004',
  'cat-womenswear',
  ARRAY[
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY['S', 'M', 'L'],
  '[
    {"name": "Desert Sand", "hex": "#E5D3B3"},
    {"name": "Noir Matte", "hex": "#1C1A17"}
  ]'::jsonb,
  8,
  true,
  4.6,
  18
),
(
  'prod-005',
  'Silk Bias-Cut Slip Dress',
  'silk-bias-cut-slip-dress',
  'Luxurious heavy-weight Mulberry silk, cut on the bias to drape seamlessly over the body. Features adjustable spaghetti straps, a delicate cowl neckline, and a subtle mid-calf side split. A captivating piece for dinner parties or evening galas.',
  185,
  220,
  'DR-SBC-BLK-005',
  'cat-womenswear',
  ARRAY[
    'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY['XS', 'S', 'M', 'L'],
  '[
    {"name": "Midnight Black", "hex": "#121212"},
    {"name": "Champagne Satin", "hex": "#F0E6D2"}
  ]'::jsonb,
  12,
  false,
  4.9,
  34
),
(
  'prod-006',
  'Minimalist Calfskin Chelsea Boots',
  'minimalist-calfskin-chelsea-boots',
  'Expertly handcrafted in Portugal from high-grade vegetable-tanned calfskin leather. Featuring flexible elasticated side panels, custom heel pull tabs, and durable stacked leather soles with rubber insert grips. Adapts perfectly to the foot over time.',
  295,
  350,
  'BO-MCC-BLK-006',
  'cat-accessories',
  ARRAY[
    'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY['37', '38', '39', '40', '41', '42'],
  '[
    {"name": "Premium Espresso", "hex": "#3E2723"},
    {"name": "Pitch Obsidian", "hex": "#1A1A1A"}
  ]'::jsonb,
  10,
  false,
  4.9,
  15
),
(
  'prod-007',
  'Italian Leather Crossbody Bag',
  'italian-leather-crossbody-bag',
  'A structural, sculptural shoulder bag made from premium smooth Italian leather. It has a micro-suede lining, an internal pocket card slot, an adjustable flat shoulder strap, and premium gold-toned lock closures.',
  220,
  NULL,
  'BG-ILC-SAD-007',
  'cat-accessories',
  ARRAY[
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY['ONE SIZE'],
  '[
    {"name": "Saddle Tan", "hex": "#C68B59"},
    {"name": "Noir Classic", "hex": "#111111"}
  ]'::jsonb,
  18,
  true,
  4.8,
  21
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  compare_at_price = EXCLUDED.compare_at_price,
  sku = EXCLUDED.sku,
  category_id = EXCLUDED.category_id,
  images = EXCLUDED.images,
  sizes = EXCLUDED.sizes,
  colors = EXCLUDED.colors,
  inventory = EXCLUDED.inventory,
  featured = EXCLUDED.featured,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count;
