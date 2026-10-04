'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartLine } from '@/types';

interface CartState {
  items: CartLine[];
  coupon: string | null;
  add: (line: Omit<CartLine, 'qty'>, qty?: number) => void;
  remove: (slug: string, size: string, color: string) => void;
  updateQty: (slug: string, size: string, color: string, qty: number) => void;
  clear: () => void;
  applyCoupon: (code: string | null) => void;
}

export const COUPONS: Record<string, { percent: number; label: string }> = {
  REFLECT10: { percent: 10, label: '10% off your order' },
  MONO15: { percent: 15, label: '15% off above ₹3000' },
};

export const FREE_SHIPPING_THRESHOLD = 1499;
export const SHIPPING_FEE = 99;
const MAX_QTY = 10;

const lineKey = (line: Pick<CartLine, 'slug' | 'size' | 'color'>) =>
  `${line.slug}__${line.size}__${line.color}`;

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      coupon: null,
      add: (line, qty = 1) =>
        set((state) => {
          const key = lineKey(line);
          const existing = state.items.find((i) => lineKey(i) === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                lineKey(i) === key ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY) } : i
              ),
            };
          }
          return { items: [...state.items, { ...line, qty: Math.min(qty, MAX_QTY) }] };
        }),
      remove: (slug, size, color) =>
        set((state) => ({
          items: state.items.filter((i) => lineKey(i) !== lineKey({ slug, size, color })),
        })),
      updateQty: (slug, size, color, qty) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              lineKey(i) === lineKey({ slug, size, color })
                ? { ...i, qty: Math.min(Math.max(qty, 1), MAX_QTY) }
                : i
            )
            .filter((i) => i.qty > 0),
        })),
      clear: () => set({ items: [], coupon: null }),
      applyCoupon: (code) => set({ coupon: code }),
    }),
    {
      name: 'reflect-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export const selectCartCount = (state: CartState) =>
  state.items.reduce((total, line) => total + line.qty, 0);

export const selectMrpTotal = (state: CartState) =>
  state.items.reduce((total, line) => total + line.mrp * line.qty, 0);

export const selectSubTotal = (state: CartState) =>
  state.items.reduce((total, line) => total + line.price * line.qty, 0);