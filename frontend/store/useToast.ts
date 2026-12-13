'use client';

import { create } from 'zustand';

export interface Toast {
  id: string | number;
  message: string;
  action?: { label: string; href: string };
}

export interface ToastOptions {
  /** Stable id: re-using it replaces the existing toast instead of stacking a new one. */
  id?: string | number;
  action?: Toast['action'];
}

interface ToastState {
  toasts: Toast[];
  push: (message: string, options?: ToastOptions) => void;
  dismiss: (id: Toast['id']) => void;
}

let nextId = 1;
const timers = new Map<Toast['id'], ReturnType<typeof setTimeout>>();

const removeToast = (id: Toast['id']) =>
  useToastStore.setState((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (message, { id = nextId++, action } = {}) => {
    const previousTimer = timers.get(id);
    if (previousTimer) clearTimeout(previousTimer);

    const entry: Toast = { id, message, action };
    set((state) => ({
      toasts: state.toasts.some((t) => t.id === id)
        ? state.toasts.map((t) => (t.id === id ? entry : t))
        : [...state.toasts, entry],
    }));

    timers.set(
      id,
      setTimeout(() => {
        timers.delete(id);
        removeToast(id);
      }, 3200)
    );
  },
  dismiss: (id) => {
    const timer = timers.get(id);
    if (timer) clearTimeout(timer);
    timers.delete(id);
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));

/**
 * `toast('Saved', { label: 'View bag', href: '/cart' })` remains supported,
 * and `toast('Cart is empty', { id: 'cart-empty' })` deduplicates by id.
 */
export const toast = (message: string, options?: ToastOptions | Toast['action']) => {
  const isAction = options && 'label' in options && 'href' in options;
  useToastStore
    .getState()
    .push(message, isAction ? { action: options as Toast['action'] } : (options as ToastOptions));
};
