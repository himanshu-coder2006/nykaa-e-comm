'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Address, AddressDraft, Order, PaymentMode, Totals } from '@/types';

export interface MockUser {
  name: string;
  email: string;
  phone: string;
  memberSince: string;
}

export interface OrderDraft {
  items: Order['items'];
  totals: Totals;
  address: Address;
  payment: PaymentMode;
}

const ORDER_COUNT = 10427;

interface AuthState {
  user: MockUser | null;
  method: 'phone' | 'email';
  addresses: Address[];
  orders: Order[];
  lastOrder: Order | null;
  login: (user: MockUser) => void;
  logout: () => void;
  addAddress: (address: AddressDraft) => Address;
  removeAddress: (id: string) => void;
  placeOrder: (draft: OrderDraft) => Order;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      method: 'phone',
      addresses: [],
      orders: [],
      lastOrder: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
      addAddress: (address) => {
        const created: Address = {
          ...address,
          id: address.id ?? `addr-${Date.now().toString(36)}`,
          type: address.type ?? 'Home',
        };
        set((state) => ({ addresses: [created, ...state.addresses] }));
        return created;
      },
      removeAddress: (id) =>
        set((state) => ({ addresses: state.addresses.filter((a) => a.id !== id) })),
      placeOrder: (draft) => {
        const order: Order = {
          id: `RFL${ORDER_COUNT + Math.floor(Math.random() * 500)}`,
          placedAt: new Date().toISOString(),
          ...draft,
        };
        set((state) => ({ orders: [order, ...state.orders], lastOrder: order }));
        return order;
      },
    }),
    {
      name: 'reflect-auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
);