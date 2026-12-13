'use client';

import { create } from 'zustand';

interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'info';
}

interface ToastState {
  toasts: Toast[];
  add: (message: string, type?: Toast['type']) => void;
  remove: (id: string) => void;
}

let id = 0;

export const useToast = create<ToastState>((set) => ({
  toasts: [],
  add: (message, type = 'info') => {
    const newId = String(++id);
    set((state) => ({ toasts: [...state.toasts, { id: newId, message, type }] }));
    setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== newId) })), 4000);
  },
  remove: (id: string) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export function toast(message: string, type?: 'success' | 'error' | 'info') {
  useToast.getState().add(message, type);
}
