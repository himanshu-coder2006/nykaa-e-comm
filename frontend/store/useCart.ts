'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartLine } from '@/types';
import { cartService } from '@/lib/services';
import { getSessionId } from '@/lib/api';

interface CartState {
  items: CartLine[];
  coupon: string | null;
  loading: boolean;
  fetch: () => Promise<void>;
  add: (line: Omit<CartLine, 'qty'>, qty?: number) => void;
  remove: (slug: string, size: string, color: string) => void;
  updateQty: (slug: string, size: string, color: string, qty: number) => void;
  clear: () => void;
  applyCoupon: (code: string | null) => void;
}

export const COUPONS: Record<string, { percent: number; label: string }> = {
  REFLECT10: { percent: 10, label: '10% off every order above ₹499' },
  STYLE15: { percent: 15, label: '15% off orders above ₹5,000' },
};

export const FREE_SHIPPING_THRESHOLD = 1499;
export const SHIPPING_FEE = 99;
const MAX_QTY = 10;

const lineKey = (line: Pick<CartLine, 'slug' | 'size' | 'color'>) =>
  `${line.slug}__${line.size}__${line.color}`;

const toCartLine = (i: any): CartLine => ({
  productId: String(i.product || i.productId || ''),
  slug: i.slug,
  name: i.name,
  brand: i.brand || '',
  price: i.price,
  mrp: i.mrp,
  image: i.image || '',
  size: i.size || '',
  color: i.color || '',
  qty: i.qty,
});

const syncFromApi = (cart: any) => ({
  items: (cart?.items || []).map(toCartLine),
  coupon: cart?.couponCode || null,
});

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      loading: false,
      fetch: async () => {
        try {
          set({ loading: true });
          const res: any = await cartService.get();
          set({ ...syncFromApi(res.data), loading: false });
        } catch (e) {
          set({ loading: false });
        }
      },
      add: (line, qty = 1) => {
        // optimistic
        set((state) => {
          const key = lineKey(line);
          const existing = state.items.find((i) => lineKey(i) === key);
          if (existing) {
            return { items: state.items.map((i) => lineKey(i) === key ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY) } : i) };
          }
          return { items: [...state.items, { ...line, qty: Math.min(qty, MAX_QTY) }] };
        });
        cartService.add({ ...line, qty }).then((res: any) => {
          if (res?.data) set(syncFromApi(res.data));
        }).catch(() => { /* keep optimistic */ });
      },
      remove: (slug, size, color) => {
        set((state) => ({ items: state.items.filter((i) => lineKey(i) !== lineKey({ slug, size, color })) }));
        cartService.remove({ slug, size, color }).then((res: any) => { if (res?.data) set(syncFromApi(res.data)); }).catch(() => {});
      },
      updateQty: (slug, size, color, qty) => {
        set((state) => ({
          items: state.items.map((i) => lineKey(i) === lineKey({ slug, size, color }) ? { ...i, qty: Math.min(Math.max(qty, 1), MAX_QTY) } : i).filter((i) => i.qty > 0),
        }));
        cartService.update({ slug, size, color, qty }).then((res: any) => { if (res?.data) set(syncFromApi(res.data)); }).catch(() => {});
      },
      clear: () => {
        set({ items: [], coupon: null });
        cartService.clear().catch(() => {});
      },
      applyCoupon: (code) => {
        set({ coupon: code });
        if (code) cartService.applyCoupon(code).then((res: any) => { if (res?.data) set(syncFromApi(res.data)); }).catch(() => {});
        else cartService.removeCoupon().then((res: any) => { if (res?.data) set(syncFromApi(res.data)); }).catch(() => {});
      },
    }),
    {
      name: 'reflect-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, coupon: state.coupon }),
    }
  )
);

export const selectCartCount = (state: CartState) =>
  state.items.reduce((total, line) => total + line.qty, 0);
export const selectMrpTotal = (state: CartState) =>
  state.items.reduce((total, line) => total + line.mrp * line.qty, 0);
export const selectSubTotal = (state: CartState) =>
  state.items.reduce((total, line) => total + line.price * line.qty, 0);