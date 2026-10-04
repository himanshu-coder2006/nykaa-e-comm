'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { MEGA_MENU, NAV_LINKS } from '@/data/site';
import { cx } from '@/lib/format';

/** Slide-in drawer used on mobile in place of the desktop navbar + mega menu. */
export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>('Shop');

  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="left">
      <nav aria-label="Mobile">
        <ul className="border-b border-line">
          {NAV_LINKS.map((link) => (
            <li key={link.label} className="border-b border-line">
              <Link
                href={link.href}
                onClick={onClose}
                className="block py-4 font-display text-[30px] uppercase leading-none"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <ul className="mt-6">
          {MEGA_MENU.map((column) => {
            const isOpen = expanded === column.heading;
            return (
              <li key={column.heading} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : column.heading)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between py-4 text-left text-[13px] font-medium uppercase tracking-[0.12em]"
                >
                  {column.heading}
                  <ChevronDown
                    className={cx('h-4 w-4 transition-transform duration-300', isOpen && 'rotate-180')}
                    aria-hidden
                  />
                </button>
                {isOpen && (
                  <ul className="pb-4">
                    {column.links.map((item) => (
                      <li key={`${column.heading}-${item.href}`}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className="block py-2 text-[13px] text-muted transition-colors hover:text-ink"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        <ul className="mt-6 space-y-3">
          {[
            { label: 'Search', href: '/search' },
            { label: 'Wishlist', href: '/wishlist' },
            { label: 'Cart', href: '/cart' },
            { label: 'Account', href: '/account' },
            { label: 'Help Center', href: '/help-center' },
          ].map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={onClose}
                className="block text-[12px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Drawer>
  );
}