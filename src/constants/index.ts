import { Category, Product } from '../types';

export const LUXURY_CATEGORIES: Category[] = [
  {
    id: 'cat-new-arrivals',
    name: 'New Arrivals',
    slug: 'new-arrivals',
    description: 'Fresh editorial additions for the current season.',
    imageUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'cat-womenswear',
    name: 'Womenswear',
    slug: 'womenswear',
    description: 'Tailored jackets, pure wool knits, and silk essentials.',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'cat-menswear',
    name: 'Menswear',
    slug: 'menswear',
    description: 'Minimalist shirts, structured trousers, and timeless coats.',
    imageUrl: 'https://images.unsplash.com/photo-1505022610485-0249ba5b3675?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'cat-accessories',
    name: 'Accessories',
    slug: 'accessories',
    description: 'Fine leather goods, boots, and accent pieces.',
    imageUrl: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80'
  }
];

export const LUXURY_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Oversized Cashmere Blend Coat',
    slug: 'oversized-cashmere-blend-coat',
    description: 'Crafted from a luxurious wool-cashmere blend with a clean, unlined finish. An oversized silhouette with wide lapels, drop shoulders, and dual side welt pockets. Self-tie belted waist for optional definition. A timeless editorial layering masterpiece in warm oatmeal.',
    price: 395,
    compareAtPrice: 450,
    sku: 'CO-OCB-OAT-001',
    categoryId: 'cat-womenswear',
    categoryName: 'Womenswear',
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Warm Oatmeal', hex: '#EAE0D5' },
      { name: 'Midnight Charcoal', hex: '#2B2D42' }
    ],
    inventory: 15,
    featured: true,
    rating: 4.9,
    reviewCount: 42,
    createdAt: '2026-05-01'
  },
  {
    id: 'prod-002',
    name: 'Tailored Merino Ribbed Sweater',
    slug: 'tailored-merino-ribbed-sweater',
    description: 'Knitted from premium extrafine merino wool. Designed with a close-fitting high-neck silhouette, detailed with a delicate ribbed construction and elegant split cuffs. Breathable, thermal, and designed to wear effortlessly as a layer or on its own.',
    price: 135,
    compareAtPrice: null,
    sku: 'SW-TMR-CRM-002',
    categoryId: 'cat-womenswear',
    categoryName: 'Womenswear',
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Alabaster Ivory', hex: '#FDFBF7' },
      { name: 'Sage Green', hex: '#A3B18A' }
    ],
    inventory: 24,
    featured: true,
    rating: 4.8,
    reviewCount: 29,
    createdAt: '2026-05-15'
  },
  {
    id: 'prod-003',
    name: 'Crisp Poplin Cotton Shirt',
    slug: 'crisp-poplin-cotton-shirt',
    description: 'An essential tailored shirt made from crisp, organic cotton poplin. Featuring structured cuffs, a neat point collar, and a slightly curved hem. Ideal for corporate elegance or styled unbuttoned over a silk vest.',
    price: 95,
    compareAtPrice: 120,
    sku: 'SH-CPC-WHT-003',
    categoryId: 'cat-menswear',
    categoryName: 'Menswear',
    images: [
      'https://images.unsplash.com/photo-1505022610485-0249ba5b3675?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Optic White', hex: '#FFFFFF' },
      { name: 'Sky Blue Ribbon', hex: '#D0E1F9' }
    ],
    inventory: 30,
    featured: true,
    rating: 4.7,
    reviewCount: 56,
    createdAt: '2026-05-20'
  },
  {
    id: 'prod-004',
    name: 'Structured Linen-Blend Blazer',
    slug: 'structured-linen-blend-blazer',
    description: 'Constructed from lightweight, breathable linen and cotton fibers. Features custom single-button front closure, clean notch lapels, structured shoulder padding, and double back vents. Effortless Parisian tailored look.',
    price: 245,
    compareAtPrice: null,
    sku: 'BL-SLB-SND-004',
    categoryId: 'cat-womenswear',
    categoryName: 'Womenswear',
    images: [
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['S', 'M', 'L'],
    colors: [
      { name: 'Desert Sand', hex: '#E5D3B3' },
      { name: 'Noir Matte', hex: '#1C1A17' }
    ],
    inventory: 8,
    featured: true,
    rating: 4.6,
    reviewCount: 18,
    createdAt: '2026-06-02'
  },
  {
    id: 'prod-005',
    name: 'Silk Bias-Cut Slip Dress',
    slug: 'silk-bias-cut-slip-dress',
    description: 'Luxurious heavy-weight Mulberry silk, cut on the bias to drape seamlessly over the body. Features adjustable spaghetti straps, a delicate cowl neckline, and a subtle mid-calf side split. A captivating piece for dinner parties or evening galas.',
    price: 185,
    compareAtPrice: 220,
    sku: 'DR-SBC-BLK-005',
    categoryId: 'cat-womenswear',
    categoryName: 'Womenswear',
    images: [
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Midnight Black', hex: '#121212' },
      { name: 'Champagne Satin', hex: '#F0E6D2' }
    ],
    inventory: 12,
    featured: false,
    rating: 4.9,
    reviewCount: 34,
    createdAt: '2026-06-10'
  },
  {
    id: 'prod-006',
    name: 'Minimalist Calfskin Chelsea Boots',
    slug: 'minimalist-calfskin-chelsea-boots',
    description: 'Expertly handcrafted in Portugal from high-grade vegetable-tanned calfskin leather. Featuring flexible elasticated side panels, custom heel pull tabs, and durable stacked leather soles with rubber insert grips. Adapts perfectly to the foot over time.',
    price: 295,
    compareAtPrice: 350,
    sku: 'BO-MCC-BLK-006',
    categoryId: 'cat-accessories',
    categoryName: 'Accessories',
    images: [
      'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['37', '38', '39', '40', '41', '42'],
    colors: [
      { name: 'Premium Espresso', hex: '#3E2723' },
      { name: 'Pitch Obsidian', hex: '#1A1A1A' }
    ],
    inventory: 10,
    featured: false,
    rating: 4.9,
    reviewCount: 15,
    createdAt: '2026-06-12'
  },
  {
    id: 'prod-007',
    name: 'Italian Leather Crossbody Bag',
    slug: 'italian-leather-crossbody-bag',
    description: 'A structural, sculptural shoulder bag made from premium smooth Italian leather. It has a micro-suede lining, an internal pocket card slot, an adjustable flat shoulder strap, and premium gold-toned lock closures.',
    price: 220,
    compareAtPrice: null,
    sku: 'BG-ILC-SAD-007',
    categoryId: 'cat-accessories',
    categoryName: 'Accessories',
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80'
    ],
    sizes: ['ONE SIZE'],
    colors: [
      { name: 'Saddle Tan', hex: '#C68B59' },
      { name: 'Noir Classic', hex: '#111111' }
    ],
    inventory: 18,
    featured: true,
    rating: 4.8,
    reviewCount: 21,
    createdAt: '2026-06-15'
  }
];

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'rating', label: 'Top Rated' }
];
