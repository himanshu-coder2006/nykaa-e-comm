'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuth';
import { useCartStore } from '@/store/useCart';
import { useWishlistStore } from '@/store/useWishlist';

export default function SessionSync() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const fetchAddresses = useAuthStore((s) => s.fetchAddresses);
  const fetchCart = useCartStore((s) => s.fetch);
  const fetchWishlist = useWishlistStore((s) => s.fetch);
  useEffect(() => {
    fetchMe().then(() => {
      fetchAddresses();
      fetchCart();
      fetchWishlist();
    });
  }, [fetchMe, fetchAddresses, fetchCart, fetchWishlist]);
  return null;
}