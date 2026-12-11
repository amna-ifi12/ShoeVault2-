export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  gender: string;
  priceCents: number;
  originalPriceCents: number | null;
  description: string;
  badge: string | null;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  ratingAvg: string;
  reviewCount: number;
  stockCount: number;
  sizesJson: string[];
  colorsJson: ProductColor[];
  imagesJson: string[];
  specsJson: ProductSpec[];
  createdAt?: string;
}

export interface ProductReview {
  id: number;
  productId: number;
  authorName: string;
  authorContext: string;
  rating: number;
  title: string;
  comment: string;
  isSample: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  category: string;
  priceCents: number;
  image: string;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  maxStock: number;
}

export interface PaymentConfig {
  stripeConfigured: boolean;
  mode: 'stripe' | 'sandbox';
  freeShippingThresholdCents: number;
  flatShippingCents: number;
  supportedMethods: Array<'cod' | 'card_gateway' | 'online_gateway'>;
}

export interface OrderItemRecord {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  productSlug: string;
  productImage: string;
  selectedSize: string;
  selectedColor: string;
  unitPriceCents: number;
  quantity: number;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentProvider: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  status: string;
  createdAt: string;
  items?: OrderItemRecord[];
}

export const CATEGORIES = [
  'All',
  'Sneakers',
  'Running shoes',
  'Sports shoes',
  'Casual shoes',
  'Formal shoes',
  'Boots',
  'Sandals and slides',
] as const;

export const GENDERS = ['All', 'Men', 'Women', 'Unisex'] as const;

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
