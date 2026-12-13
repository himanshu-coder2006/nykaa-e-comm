'use client';

import { create } from 'zustand';
import { api } from '@/lib/api';

export interface AdminSession {
  _id: string;
  name: string;
  email: string;
  role: string;
  permissions?: string[];
  lastLogin?: string;
}

interface AdminAuthState {
  admin: AdminSession | null;
  checked: boolean;
  loading: boolean;
  pending2fa: { email: string } | null;
  check: (force?: boolean) => Promise<AdminSession | null>;
  login: (email: string, password: string) => Promise<'ok' | '2fa'>;
  verify2fa: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  clear: () => void;
}

/**
 * Admin sessions are httpOnly cookies, so localStorage is never used here.
 * The cookie is the source of truth; this store only mirrors it for the UI.
 */
export const useAdminAuth = create<AdminAuthState>((set, get) => ({
  admin: null,
  checked: false,
  loading: false,
  pending2fa: null,

  check: async (force = false) => {
    if (!force && get().checked) return get().admin;
    set({ loading: true });
    try {
      const res = await api.get<{ success: boolean; data: AdminSession }>('/auth/admin/me');
      set({ admin: res.data, checked: true, loading: false });
      return res.data;
    } catch {
      set({ admin: null, checked: true, loading: false });
      return null;
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const res = await api.post<{
        success: boolean;
        data: AdminSession | { requires2FA: boolean; email: string };
        token?: string;
      }>('/auth/admin/login', { email, password });

      if ('requires2FA' in res.data && res.data.requires2FA) {
        set({ loading: false, pending2fa: { email: res.data.email || email } });
        return '2fa';
      }
      set({ admin: res.data as AdminSession, checked: true, loading: false, pending2fa: null });
      return 'ok';
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  verify2fa: async (email, code) => {
    set({ loading: true });
    try {
      const res = await api.post<{ success: boolean; data: AdminSession }>('/auth/admin/verify-2fa', {
        email,
        code,
      });
      set({ admin: res.data, checked: true, loading: false, pending2fa: null });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/admin/logout');
    } catch {
      /* always clear the local mirror, even if the request fails */
    }
    set({ admin: null, checked: true, pending2fa: null });
  },

  clear: () => set({ admin: null, checked: true, pending2fa: null }),
}));
