'use client';

import { useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Accordion } from '@/components/ui/Accordion';
import { cx, inr } from '@/lib/format';
import type { Product, ProductColor } from '@/types';

export interface FacetValue {
  brands: string[];
  colors: ProductColor[];
  sizes: string[];
  occasions: string[];
  fits: string[];
  priceMin: number;
  priceMax: number;
}

export interface FilterState {
  brands: string[];
  colors: string[];
  sizes: string[];
  occasions: string[];
  fits: string[];
  price: [number, number];
  minDiscount: number;
}

export const emptyFilters = (facets: FacetValue): FilterState => ({
  brands: [],
  colors: [],
  sizes: [],
  occasions: [],
  fits: [],
  price: [0, Math.max(facets.priceMax, 1000)],
  minDiscount: 0,
});

export function applyFilters(products: Product[], filters: FilterState): Product[] {
  return products.filter((product) => {
    if (filters.brands.length && !filters.brands.includes(product.brand)) return false;
    if (filters.occasions.length && !product.occasion.some((o) => filters.occasions.includes(o))) return false;
    if (filters.fits.length && !filters.fits.includes(product.fit)) return false;
    if (
      filters.colors.length &&
      !product.colors.some((c) => filters.colors.includes(c.name))
    )
      return false;
    if (filters.sizes.length && !filters.sizes.some((s) => product.sizes.includes(s))) return false;
    if (product.price < filters.price[0] || product.price > filters.price[1]) return false;
    if (product.discount < filters.minDiscount) return false;
    return true;
  });
}

const DISCOUNT_STEPS = [0, 30, 40, 50, 60];

/* --------------------------------------------------------------- check box */

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-3 py-1.5 text-[13px]">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={cx(
            'grid h-4 w-4 shrink-0 place-items-center rounded-[2px] border transition-colors duration-150',
            'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
            checked ? 'border-ink bg-ink' : 'border-line bg-paper hover:border-ink'
          )}
        >
          {checked && (
            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 fill-none stroke-paper stroke-[2]">
              <path d="M2.5 6.2 4.8 8.5 9.5 3.5" />
            </svg>
          )}
        </span>
        <span className="flex-1 text-ink">{label}</span>
        {count !== undefined && <span className="text-[11px] text-muted">{count}</span>}
      </label>
    </li>
  );
}

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/* ------------------------------------------------------------- filter body */

function FilterBody({
  facets,
  filters,
  setFilters,
  brandCounts,
}: {
  facets: FacetValue;
  filters: FilterState;
  setFilters: (next: FilterState) => void;
  brandCounts: Record<string, number>;
}) {
  const max = Math.max(facets.priceMax, 1000);

  return (
    <Accordion
      defaultOpen={0}
      allowMultiple
      items={[
        {
          title: 'Category',
          content: (
            <p className="text-[13px]">Showing every style in this category. Use the brand and price filters to narrow it down.</p>
          ),
        },
        {
          title: 'Brand',
          content: (
            <ul>
              {facets.brands.map((brand) => (
                <CheckRow
                  key={brand}
                  label={brand}
                  count={brandCounts[brand]}
                  checked={filters.brands.includes(brand)}
                  onChange={() => setFilters({ ...filters, brands: toggle(filters.brands, brand) })}
                />
              ))}
            </ul>
          ),
        },
        {
          title: 'Price Range',
          content: (
            <div>
              <div className="mb-5 flex items-center justify-between text-[12px]">
                <span className="rounded-tab border border-line px-3 py-1.5">{inr(filters.price[0])}</span>
                <span aria-hidden className="h-px w-3 bg-line" />
                <span className="rounded-tab border border-line px-3 py-1.5">{inr(filters.price[1])}</span>
              </div>
              <label className="block">
                <span className="ui-label">Minimum price</span>
                <input
                  type="range"
                  min={0}
                  max={max}
                  step={100}
                  value={filters.price[0]}
                  onChange={(event) =>
                    setFilters({
                      ...filters,
                      price: [Math.min(Number(event.target.value), filters.price[1]), filters.price[1]],
                    })
                  }
                  className="mt-3 w-full accent-ink"
                />
              </label>
              <label className="mt-4 block">
                <span className="ui-label">Maximum price</span>
                <input
                  type="range"
                  min={0}
                  max={max}
                  step={100}
                  value={filters.price[1]}
                  onChange={(event) =>
                    setFilters({
                      ...filters,
                      price: [filters.price[0], Math.max(Number(event.target.value), filters.price[0])],
                    })
                  }
                  className="mt-3 w-full accent-ink"
                />
              </label>
            </div>
          ),
        },
        {
          title: 'Discount',
          content: (
            <ul>
              {DISCOUNT_STEPS.slice(1).map((step) => (
                <CheckRow
                  key={step}
                  label={`${step}% and above`}
                  checked={filters.minDiscount === step}
                  onChange={() =>
                    setFilters({ ...filters, minDiscount: filters.minDiscount === step ? 0 : step })
                  }
                />
              ))}
            </ul>
          ),
        },
        {
          title: 'Size',
          content: (
            <ul className="flex flex-wrap gap-2">
              {facets.sizes.map((size) => {
                const active = filters.sizes.includes(size);
                return (
                  <li key={size}>
                    <button
                      type="button"
                      onClick={() => setFilters({ ...filters, sizes: toggle(filters.sizes, size) })}
                      aria-pressed={active}
                      className={cx(
                        'rounded-tab border px-3.5 py-2 text-[12px] uppercase tracking-[0.08em] transition-colors',
                        active
                          ? 'border-ink bg-ink text-paper'
                          : 'border-line bg-paper hover:border-ink hover:bg-mist'
                      )}
                    >
                      {size}
                    </button>
                  </li>
                );
              })}
            </ul>
          ),
        },
        {
          title: 'Colour',
          content: (
            <ul className="grid grid-cols-2 gap-2">
              {facets.colors.map((color) => {
                const active = filters.colors.includes(color.name);
                return (
                  <li key={color.name}>
                    <button
                      type="button"
                      onClick={() => setFilters({ ...filters, colors: toggle(filters.colors, color.name) })}
                      aria-pressed={active}
                      className={cx(
                        'flex w-full items-center gap-2.5 rounded-tab border px-2.5 py-2 text-left text-[12px] transition-colors',
                        active ? 'border-ink bg-mist' : 'border-line hover:border-ink'
                      )}
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-line"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden
                      />
                      <span className="truncate">{color.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ),
        },
        {
          title: 'Occasion',
          content: (
            <ul>
              {facets.occasions.map((occasion) => (
                <CheckRow
                  key={occasion}
                  label={occasion}
                  checked={filters.occasions.includes(occasion)}
                  onChange={() => setFilters({ ...filters, occasions: toggle(filters.occasions, occasion) })}
                />
              ))}
            </ul>
          ),
        },
        {
          title: 'Fit',
          content: (
            <ul>
              {facets.fits.map((fit) => (
                <CheckRow
                  key={fit}
                  label={fit}
                  checked={filters.fits.includes(fit)}
                  onChange={() => setFilters({ ...filters, fits: toggle(filters.fits, fit) })}
                />
              ))}
            </ul>
          ),
        },
      ]}
    />
  );
}

/* ------------------------------------------------------------------ export */

interface ProductFiltersProps {
  facets: FacetValue;
  filters: FilterState;
  setFilters: (next: FilterState) => void;
  brandCounts: Record<string, number>;
  resultCount: number;
}

const countActive = (filters: FilterState): number =>
  filters.brands.length +
  filters.colors.length +
  filters.sizes.length +
  filters.occasions.length +
  filters.fits.length +
  (filters.minDiscount > 0 ? 1 : 0);

const useActiveCount = (filters: FilterState) => countActive(filters);

/** Desktop-only sticky sidebar. */
export function FilterSidebar({
  facets,
  filters,
  setFilters,
  brandCounts,
}: ProductFiltersProps) {
  const activeCount = useActiveCount(filters);
  return (
    <aside className="hidden lg:block" aria-label="Product filters">
      <div className="flex items-baseline justify-between pb-5">
        <h2 className="font-display text-[26px] uppercase leading-none">Filters</h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => setFilters(emptyFilters(facets))}
            className="flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
          >
            <X className="h-3 w-3" aria-hidden /> Clear
          </button>
        )}
      </div>
      <FilterBody facets={facets} filters={filters} setFilters={setFilters} brandCounts={brandCounts} />
    </aside>
  );
}

/** Mobile-only trigger + bottom-sheet drawer. */
export function FilterTrigger({
  facets,
  filters,
  setFilters,
  brandCounts,
  resultCount,
}: ProductFiltersProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activeCount = useActiveCount(filters);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="inline-flex items-center gap-2 rounded-tab border border-line px-5 py-2.5 text-[13px] font-medium uppercase tracking-[0.1em] transition-colors hover:border-ink"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        Filters
        {activeCount > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] text-paper">
            {activeCount}
          </span>
        )}
      </button>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Filters"
        side="left"
        footer={
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setFilters(emptyFilters(facets))}
              className="flex-1 rounded-btn border border-line px-4 py-3 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-ink"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="flex-1 rounded-btn border border-ink bg-ink px-4 py-3 text-[13px] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              Show {resultCount}
            </button>
          </div>
        }
      >
        <FilterBody facets={facets} filters={filters} setFilters={setFilters} brandCounts={brandCounts} />
      </Drawer>
    </div>
  );
}

export function useFilterBrandCounts(products: Product[]): Record<string, number> {
  return useMemo(() => {
    const counts: Record<string, number> = {};
    for (const product of products) {
      counts[product.brand] = (counts[product.brand] ?? 0) + 1;
    }
    return counts;
  }, [products]);
}