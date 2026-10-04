'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { cx, inr } from '@/lib/format';
import { searchProducts, TRENDING_SEARCHES } from '@/lib/search';

export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => (query.trim().length >= 2 ? searchProducts(query, 6) : []), [query]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  const go = useCallback(() => {
    onClose();
  }, [onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[130] bg-paper"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label="Search REFLECT"
        >
          <div className="shell">
            <div className="flex items-center justify-between border-b border-line py-4">
              <p className="ui-label">Search</p>
              <button
                type="button"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-btn border border-line transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                aria-label="Close search"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <div className="py-8 md:py-12">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (query.trim()) go();
                }}
              >
                <label htmlFor="reflect-search" className="sr-only">
                  Search products, brands and categories
                </label>
                <div className="flex items-center gap-4 border-b-2 border-ink pb-4">
                  <Search className="h-6 w-6 shrink-0 md:h-8 md:w-8" aria-hidden />
                  <input
                    id="reflect-search"
                    ref={inputRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="WHAT ARE YOU LOOKING FOR?"
                    className="w-full bg-transparent font-display text-[clamp(24px,5vw,64px)] uppercase leading-none tracking-[-0.01em] placeholder:text-line focus:outline-none"
                  />
                </div>
              </form>

              {query.trim().length >= 2 && (
                <div className="mt-8">
                  <p className="ui-label mb-4">Results</p>
                  {results.length === 0 ? (
                    <p className="ui-meta">No matches. Try &ldquo;hoodie&rdquo;, &ldquo;saree&rdquo; or a brand name.</p>
                  ) : (
                    <ul className="divide-y divide-line border-y border-line">
                      {results.map(({ product }) => (
                        <li key={product.slug}>
                          <Link
                            href={`/p/${product.slug}`}
                            onClick={go}
                            className="flex items-center gap-4 py-3 transition-opacity hover:opacity-60"
                          >
                            <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-btn bg-mist">
                              <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                            </div>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-semibold">{product.name}</span>
                              <span className="block text-[11px] uppercase tracking-[0.12em] text-muted">
                                {product.brand}
                              </span>
                            </span>
                            <span className="shrink-0 text-[13px] font-semibold">{inr(product.price)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href={`/search?q=${encodeURIComponent(query.trim())}`}
                    onClick={go}
                    className="mt-6 inline-flex items-center gap-2 rounded-btn border border-ink px-5 py-2.5 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-ink hover:text-paper"
                  >
                    See all results <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              )}

              {query.trim().length < 2 && (
                <div className="mt-10">
                  <p className="ui-label mb-4">Trending searches</p>
                  <ul className="flex flex-wrap gap-2">
                    {TRENDING_SEARCHES.map((term) => (
                      <li key={term}>
                        <button
                          type="button"
                          onClick={() => setQuery(term)}
                          className={cx(
                            'rounded-tab border border-line px-4 py-2.5 text-[12px] uppercase tracking-[0.1em]',
                            'transition-colors hover:border-ink hover:bg-ink hover:text-paper'
                          )}
                        >
                          {term}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}