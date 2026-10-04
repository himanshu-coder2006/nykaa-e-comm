'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { BRANDS } from '@/data/brands';
import { CATEGORIES } from '@/data/categories';
import { unsplash } from '@/data/images';
import { cx } from '@/lib/format';

/** A–Z jump bar + category filter + searchable brand grid for /brands. */
export function BrandDirectory({ alphabet }: { alphabet: string[] }) {
  const [letter, setLetter] = useState('All');
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => [
      { key: 'all', label: 'All categories' },
      ...CATEGORIES.map((group) => ({ key: group.key, label: group.title })),
    ],
    []
  );

  const list = useMemo(() => {
    const term = query.trim().toLowerCase();
    return BRANDS.filter((brand) => {
      if (letter !== 'All' && brand.letter !== letter) return false;
      if (category !== 'all' && !brand.category.includes(category as never)) return false;
      if (term && !`${brand.name} ${brand.tagline}`.toLowerCase().includes(term)) return false;
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [letter, category, query]);

  const tabs = [{ key: 'All', label: 'All' }, ...alphabet.map((l) => ({ key: l, label: l }))];

  return (
    <section className="border-t border-line py-16 md:py-24">
      <div className="shell">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="relative w-full lg:max-w-[340px]">
            <label htmlFor="brand-filter" className="sr-only">
              Filter brands
            </label>
            <input
              id="brand-filter"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter brands"
              className="h-12 w-full rounded-btn border border-line bg-paper px-5 pr-11 text-[13px] focus:border-ink focus:outline-none"
            />
            <Search
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
          </div>

          <div className="hide-scrollbar -mx-[var(--shell-pad)] overflow-x-auto px-[var(--shell-pad)]">
            <div className="flex gap-1.5">
              {categories.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCategory(item.key)}
                  aria-pressed={category === item.key}
                  className={cx(
                    'shrink-0 rounded-tab border px-4 py-2 text-[12px] uppercase tracking-[0.08em] transition-colors',
                    category === item.key
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line bg-paper hover:border-ink hover:bg-mist'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="hide-scrollbar -mx-[var(--shell-pad)] mt-8 overflow-x-auto px-[var(--shell-pad)]">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setLetter(tab.key)}
                aria-pressed={letter === tab.key}
                className={cx(
                  'grid h-10 w-10 shrink-0 place-items-center rounded-tab border font-display text-[15px] uppercase transition-colors',
                  letter === tab.key
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper hover:border-ink hover:bg-mist'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <p className="ui-meta mt-6" role="status">
          Showing {list.length} of {BRANDS.length} brands
        </p>

        {list.length === 0 ? (
          <p className="mt-10 rounded-card bg-mist px-6 py-16 text-center text-[13px]">
            No brands match that combination. Clear the filters to see all {BRANDS.length}.
          </p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {list.map((brand) => (
              <li key={brand.slug}>
                <Link
                  href={`/brands/${brand.slug}`}
                  className="group flex items-center gap-4 rounded-card border border-line p-4 transition-colors hover:border-ink"
                >
                  <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-btn bg-mist">
                    <Image
                      src={unsplash(brand.image, 200, 250)}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover transition-transform duration-500 ease-snap group-hover:scale-105"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[18px] uppercase leading-none">
                      {brand.name}
                    </span>
                    <span className="mt-1.5 block truncate text-[11px] text-muted">{brand.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}