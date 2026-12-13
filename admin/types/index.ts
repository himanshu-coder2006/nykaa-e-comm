export interface Order {
  _id: string;
  orderNumber: string;
  user?: { name?: string; email?: string; phone?: string };
  status: string;
  payment?: { status?: string; mode?: string };
  totals?: { total?: number; subTotal?: number; delivery?: number; couponDiscount?: number; mrpTotal?: number; discount?: number };
  createdAt: string;
  items?: any[];
  address?: any;
  notes?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  subcategory?: string;
  plp?: string;
  price: number;
  mrp: number;
  stock?: number;
  images?: string[];
  description?: string;
  sizes?: string[];
  colors?: any[];
  isActive?: boolean;
  isFeatured?: boolean;
  createdAt?: string;
}

export interface Customer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  isBlocked?: boolean;
  createdAt?: string;
  orders?: any[];
}

export interface Coupon {
  _id: string;
  code: string;
  type: string;
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount?: number;
  perUserLimit?: number;
  expiresAt?: string | null;
  isActive?: boolean;
  description?: string;
}

export interface InventoryItem {
  _id: string;
  product: string | { name?: string; slug?: string; brand?: string };
  sku?: string;
  quantity: number;
  lowStockThreshold?: number;
}

export interface AdminSession {
  _id: string;
  name: string;
  email: string;
  role: string;
  permissions?: string[];
  lastLogin?: string;
}

export interface DashboardData {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  revenue: number;
  pendingOrders: number;
  recentOrders: any[];
  lowStock: any[];
}
