'use client';

import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cx } from '@/lib/format';
import { useIsDesktop } from '@/lib/useMediaQuery';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  side?: 'left' | 'right';
  footer?: ReactNode;
}

/** Bottom-sheet on mobile, side panel from md up. Locks body scroll + handles Escape. */
export function Drawer({ open, onClose, title, children, side = 'left', footer }: DrawerProps) {
  const isDesktop = useIsDesktop();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const hidden = isDesktop ? { x: side === 'left' ? '-100%' : '100%' } : { y: '100%' };
  const shown = { x: 0, y: 0 };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120]" role="dialog" aria-modal="true" aria-label={title}>
          <motion.button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="absolute inset-0 h-full w-full cursor-default bg-ink/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            className={cx(
              'absolute flex flex-col bg-paper',
              'inset-x-0 bottom-0 max-h-[88vh] rounded-t-card',
              'md:inset-y-0 md:bottom-auto md:max-h-none md:w-[420px] md:rounded-none',
              side === 'left'
                ? 'md:left-0 md:right-auto md:rounded-r-card'
                : 'md:left-auto md:right-0 md:rounded-l-card'
            )}
            initial={hidden}
            animate={shown}
            exit={hidden}
            transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
              <p className="font-display text-[22px] uppercase leading-none">{title ?? 'Menu'}</p>
              <button
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-btn border border-line transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                aria-label="Close"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="hide-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
            {footer && <div className="shrink-0 border-t border-line p-5">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}