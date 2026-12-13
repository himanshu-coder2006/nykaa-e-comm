'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useToastStore } from '@/store/useToast';

/** Black pill toasts, bottom centre. */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div
      className="pointer-events-none fixed bottom-5 left-1/2 z-[140] flex w-[calc(100%-32px)] max-w-[420px] -translate-x-1/2 flex-col items-center gap-2"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            type="button"
            layout
            onClick={() => dismiss(t.id)}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
            className="pointer-events-auto flex w-full items-center justify-between gap-4 rounded-full bg-ink px-5 py-3 text-left text-[13px] text-paper shadow-[0_10px_30px_rgba(0,0,0,0.25)]"
          >
            <span>{t.message}</span>
            {t.action && (
              <Link
                href={t.action.href}
                onClick={(event) => {
                  event.stopPropagation();
                  dismiss(t.id);
                }}
                className="shrink-0 rounded-full border border-paper px-3 py-1 text-[11px] uppercase tracking-[0.12em] transition-colors hover:bg-paper hover:text-ink"
              >
                {t.action.label}
              </Link>
            )}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}