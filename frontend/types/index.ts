export type ImageGroupKey = import('../data/images').ImageGroup;

export type CategoryKey =
  | 'women'
  | 'men'
  | 'kids'
  | 'home-living'
  | 'luxe'
  | 'gadgets-tech';

export type Occasion =
  | 'Casual'
  | 'Formal'
  | 'Party'
  | 'Festive'
  | 'Work'
  | 'Everyday'
  | 'Sports';

export type Fit = 'Regular' | 'Slim' | 'Relaxed' | 'Oversized' | 'Bodycon' | 'Straight';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategoryKey;
  subcategory: string;
  /** slug used by /c/[category] product listing pages */
  plp: string;
  price: number;
  mrp: number;
  discount: number;
  sizes: string[];
  colors: ProductColor[];
  images: string[];
  description: string;
  details: string[];
  rating: number;
  reviews: number;
  tags: string[];
  occasion: Occasion[];
  fit: Fit;
  material: string;
}

export interface SubCategory {
  /** url segment: /women/westernwear */
  slug: string;
  title: string;
  /** slug used by /c/[category] */
  plp: string;
  blurb: string;
  image: string;
  imageGroup: ImageGroupKey;
}

export interface CategoryGroup {
  key: CategoryKey;
  /** top level route, e.g. /women */
  route: string;
  title: string;
  navLabel: string;
  tagline: string;
  description: string;
  heroImage: string;
  heroImageGroup: ImageGroupKey;
  subcategories: SubCategory[];
  darkSection: {
    heading: string;
    body: string;
    cta: string;
    href: string;
    image: string;
  };
}

export interface Brand {
  slug: string;
  name: string;
  letter: string;
  tagline: string;
  about: string;
  image: string;
  imageGroup: ImageGroupKey;
  category: CategoryKey[];
}

export interface NavLink {
  label: string;
  href: string;
}

export interface NavColumn {
  heading: string;
  href: string;
  links: NavLink[];
}

export interface PromoCardData {
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  image: string;
  wide: boolean;
}

export interface TileData {
  title: string;
  href: string;
  image: string;
  caption?: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface CartLine {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  image: string;
  size: string;
  color: string;
  qty: number;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  type: 'Home' | 'Work' | 'Other';
}

export type AddressDraft = Omit<Address, 'id'> & { id?: string };

export type PaymentMode = 'upi' | 'card' | 'cod' | 'razorpay';

export interface OrderItem {
  slug: string;
  name: string;
  brand: string;
  qty: number;
  size: string;
  color: string;
  price: number;
  mrp: number;
  image: string;
}

export interface Totals {
  mrpTotal: number;
  subTotal: number;
  discount: number;
  couponDiscount: number;
  delivery: number;
  total: number;
}

export interface Order {
  _id?: string;
  id: string;
  orderNumber?: string;
  status: string;
  placedAt: string;
  items: OrderItem[];
  totals: Totals;
  address: Address;
  payment: PaymentMode;
}