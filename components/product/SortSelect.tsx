'use client';

import { useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '@/lib/format';

export const SORT_OPTIONS = [
  { key: 'popularity', label: 'Popularity' },
  { key: 'new', label: 'New Arrivals' },
  { key: 'price-asc', label: 'Price: Low to High' },
  { key: 'price-desc', label: 'Price: High to Low' },
  { key: 'discount', label: 'Discount' },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]['key'];

export function SortSelect({
  value,
  onChange,
  className,
}: {
  value: SortKey;
  onChange: (key: SortKey) => void;
  className?: string;
}) {
  return (
    <label className={cx('relative inline-flex items-center', className)}>
      <span className="sr-only">Sort products</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as SortKey)}
        className="appearance-none rounded-tab border border-line bg-paper py-2.5 pl-5 pr-11 text-[13px] font-medium uppercase tracking-[0.1em] transition-colors hover:border-ink focus:border-ink"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.key} value={option.key}>
            Sort: {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 h-3.5 w-3.5" aria-hidden />
    </label>
  );
}

/* ------------------------------------------------------------- sort logic */

export function useSort<T extends { price: number; discount: number; reviews: number; id: string }>(
  items: T[],
  key: SortKey
): T[] {
  return useMemo(() => {
    const copy = [...items];
    switch (key) {
      case 'price-asc':
        return copy.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return copy.sort((a, b) => b.price - a.price);
      case 'discount':
        return copy.sort((a, b) => b.discount - a.discount);
      case 'new':
        return copy.sort((a, b) => b.id.localeCompare(a.id));
      default:
        return copy.sort((a, b) => b.reviews - a.reviews);
    }
  }, [items, key]);
}