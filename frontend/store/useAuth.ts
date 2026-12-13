'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Address, AddressDraft, Order, PaymentMode, Totals } from '@/types';
import { authService, userService } from '@/lib/services';

export interface MockUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone: string;
  memberSince?: string;
  role?: string;
}

export interface OrderDraft {
  items: Order['items'];
  totals: Totals;
  address: Address;
  payment: PaymentMode;
}

const normalizeOrder = (o: any): Order => {
  if (!o) return o;
  const id = o.orderNumber || o.id || o._id || '';
  return {
    ...o,
    id,
    _id: o._id || o.id,
    orderNumber: o.orderNumber || o.id,
    placedAt: o.placedAt || o.createdAt || new Date().toISOString(),
    payment: typeof o.payment === 'string' ? o.payment : (o.payment?.mode || 'cod'),
    paymentStatus: typeof o.payment === 'object' ? o.payment?.status : undefined,
    items: (o.items || []).map((i: any) => ({ ...i, id: i._id || i.id, name: i.name })),
    totals: o.totals || { mrpTotal: 0, subTotal: 0, discount: 0, couponDiscount: 0, delivery: 0, total: 0 },
    address: o.address || {},
  };
};

interface AuthState {
  user: MockUser | null;
  token: string | null;
  addresses: Address[];
  orders: Order[];
  lastOrder: Order | null;
  loading: boolean;
  login: (emailOrPhone: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; phone?: string; password: string; confirmPassword: string; terms: boolean }) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  fetchOrders: () => Promise<void>;
  fetchAddresses: () => Promise<void>;
  updateProfile: (data: { name?: string; phone?: string }) => Promise<void>;
  addAddress: (address: AddressDraft) => Promise<Address>;
  updateAddress: (id: string, data: Partial<AddressDraft>) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  placeOrder: (draft: OrderDraft) => Promise<Order>;
  setLastOrder: (order: Order | null) => void;
}

const ORDER_COUNT = 10427;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      addresses: [],
      orders: [],
      lastOrder: null,
      loading: false,
      login: async (emailOrPhone, password) => {
        set({ loading: true });
        try {
          const res: any = await authService.login({ emailOrPhone, password });
          set({ user: res.data, token: res.token || null, loading: false });
          await get().fetchAddresses();
        } catch (e) {
          set({ loading: false });
          throw e;
        }
      },
      register: async (data) => {
        set({ loading: true });
        try {
          const res: any = await authService.register(data);
          set({ user: res.data, token: res.token || null, loading: false });
        } catch (e) {
          set({ loading: false });
          throw e;
        }
      },
      logout: async () => {
        try { await authService.logout(); } catch (e) { /* ignore */ }
        set({ user: null, token: null, addresses: [], orders: [], lastOrder: null });
      },
      fetchMe: async () => {
        try {
          const res: any = await authService.me();
          set({ user: res.data });
        } catch (e) {
          set({ user: null, token: null });
        }
      },
      fetchOrders: async () => {
        try {
          const res: any = await userService.orders();
          set({ orders: (res.data || []).map(normalizeOrder) });
        } catch (e) { /* ignore */ }
      },
      fetchAddresses: async () => {
        try {
          const res: any = await userService.addresses();
          set({ addresses: res.data || [] });
        } catch (e) { /* ignore */ }
      },
      updateProfile: async (data) => {
        const res: any = await userService.updateProfile(data);
        set((state) => ({ user: state.user ? { ...state.user, ...res.data } : null }));
      },
      updateAddress: async (id, data) => {
        await userService.updateAddress(id, data);
        set((state) => ({
          addresses: state.addresses.map((a) =>
            (a.id || (a as any)._id) === id ? { ...a, ...data } : a
          ),
        }));
      },
      addAddress: async (address) => {
        const res: any = await userService.addAddress(address);
        const created = res.data;
        set((state) => ({ addresses: [created, ...state.addresses] }));
        return created;
      },
      removeAddress: async (id) => {
        await userService.deleteAddress(id);
        set((state) => ({ addresses: state.addresses.filter((a) => a.id !== id && (a as any)._id !== id) }));
      },
      placeOrder: async (draft) => {
        const res: any = await orderService_create(draft);
        const order = normalizeOrder(res.data);
        set((state) => ({ orders: [order, ...state.orders], lastOrder: order }));
        return order;
      },
      setLastOrder: (order) => set({ lastOrder: order ? normalizeOrder(order) : null }),
    }),
    {
      name: 'reflect-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, token: state.token, lastOrder: state.lastOrder }),
    }
  )
);

// lazy import to avoid circular
import { orderService } from '@/lib/services';
const orderService_create = (draft: OrderDraft) =>
  orderService.create({
    address: draft.address,
    paymentMode: draft.payment,
    items: draft.items,
    totals: draft.totals,
    couponCode: (draft as any).couponCode || undefined,
  });
