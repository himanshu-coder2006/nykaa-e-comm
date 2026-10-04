'use client';

import { create } from 'zustand';

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; href: string };
}

interface ToastState {
  toasts: Toast[];
  push: (message: string, action?: Toast['action']) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (message, action) => {
    const id = nextId++;
    set((state) => ({ toasts: [...state.toasts, { id, message, action }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 3200);
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (message: string, action?: Toast['action']) =>
  useToastStore.getState().push(message, action);