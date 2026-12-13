'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { wishlistService } from '@/lib/services';
import { useAuthStore } from '@/store/useAuth';

interface WishlistState {
  slugs: string[];
  loading: boolean;
  fetch: () => Promise<void>;
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      slugs: [],
      loading: false,
      fetch: async () => {
        const user = useAuthStore.getState().user;
        if (!user) return;
        try {
          set({ loading: true });
          const res: any = await wishlistService.get();
          const products = res.data?.products || [];
          set({ slugs: products.map((p: any) => p.slug).filter(Boolean), loading: false });
        } catch (e) {
          set({ loading: false });
        }
      },
      toggle: (slug) => {
        set((state) => ({
          slugs: state.slugs.includes(slug) ? state.slugs.filter((s) => s !== slug) : [...state.slugs, slug],
        }));
        const user = useAuthStore.getState().user;
        if (user) {
          wishlistService.toggle(slug).then((res: any) => {
            const products = res.data?.products || [];
            set({ slugs: products.map((p: any) => p.slug).filter(Boolean) });
          }).catch(() => {});
        }
      },
      remove: (slug) => {
        set((state) => ({ slugs: state.slugs.filter((s) => s !== slug) }));
        const user = useAuthStore.getState().user;
        if (user) wishlistService.remove(slug).catch(() => {});
      },
      clear: () => {
        set({ slugs: [] });
        const user = useAuthStore.getState().user;
        if (user) wishlistService.clear().catch(() => {});
      },
    }),
    {
      name: 'reflect-wishlist',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ slugs: state.slugs }),
    }
  )
);

export const selectIsWishlisted = (slug: string) => (state: WishlistState) =>
  state.slugs.includes(slug);
export const selectWishlistCount = (state: WishlistState) => state.slugs.length;