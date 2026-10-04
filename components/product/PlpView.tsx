'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  FilterSidebar,
  FilterTrigger,
  applyFilters,
  emptyFilters,
  useFilterBrandCounts,
  type FacetValue,
  type FilterState,
} from '@/components/product/ProductFilters';
import { SortSelect, useSort, type SortKey } from '@/components/product/SortSelect';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Button } from '@/components/ui/Button';
import type { Product } from '@/types';

const PAGE_SIZE = 12;

/** Product listing view: sticky filter sidebar, sort control, grid + load more. */
export function PlpView({ products, facets }: { products: Product[]; facets: FacetValue }) {
  const searchParams = useSearchParams();
  const [sort, setSort] = useState<SortKey>('popularity');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [booting, setBooting] = useState(true);
  const [filters, setFilters] = useState<FilterState>(() => emptyFilters(facets));

  const brandParam = searchParams.get('brand');
  const discountParam = Number(searchParams.get('discount'));

  useEffect(() => {
    const next = emptyFilters(facets);
    if (brandParam) next.brands = [brandParam];
    if (discountParam > 0) next.minDiscount = discountParam;
    setFilters(next);
    setBooting(false);
  }, [facets, brandParam, discountParam]);

  const filtered = useMemo(() => applyFilters(products, filters), [products, filters]);
  const sorted = useSort(filtered, sort);
  const brandCounts = useFilterBrandCounts(products);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [filters, sort]);

  const shown = sorted.slice(0, visible);
  const hasMore = visible < sorted.length;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-3">
        <div className="lg:sticky lg:top-[100px]">
          <FilterSidebar
            facets={facets}
            filters={filters}
            setFilters={setFilters}
            brandCounts={brandCounts}
            resultCount={sorted.length}
          />
        </div>
      </div>

      <div className="lg:col-span-8 lg:col-start-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <p className="text-[12px] uppercase tracking-[0.12em] text-muted">
            <span className="text-ink">{booting ? '—' : sorted.length}</span>{' '}
            {sorted.length === 1 ? 'product' : 'products'}
          </p>
          <div className="flex items-center gap-3">
            <FilterTrigger
              facets={facets}
              filters={filters}
              setFilters={setFilters}
              brandCounts={brandCounts}
              resultCount={sorted.length}
            />
            <SortSelect value={sort} onChange={setSort} />
          </div>
        </div>

        <div className="mt-8 md:mt-10">
          <ProductGrid products={shown} columns={3} loading={booting} priorityCount={3} />
        </div>

        {hasMore && (
          <div className="mt-12 flex justify-center">
            <Button variant="secondary" size="md" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
              Load more ({sorted.length - visible} left)
            </Button>
          </div>
        )}

        {!booting && sorted.length > 0 && (
          <p className="mt-8 text-center text-[11px] uppercase tracking-[0.12em] text-muted">
            Showing {Math.min(visible, sorted.length)} of {sorted.length}
          </p>
        )}
      </div>
    </div>
  );
}