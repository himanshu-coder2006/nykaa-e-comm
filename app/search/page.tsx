'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PageHero } from '@/components/common/PageHero';
import { ProductGrid } from '@/components/product/ProductGrid';
import { FilterTabs } from '@/components/ui/FilterTabs';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProductCarousel } from '@/components/product/ProductCarousel';
import { searchProducts, SUGGESTED_SEARCHES } from '@/lib/search';
import { PRODUCTS, getTrending } from '@/lib/catalog';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'women', label: 'Women' },
  { key: 'men', label: 'Men' },
  { key: 'kids', label: 'Kids' },
  { key: 'luxe', label: 'Luxe' },
  { key: 'home-living', label: 'Home & Living' },
  { key: 'gadgets-tech', label: 'Tech' },
];

const TRENDING = getTrending(8);

function SearchResults() {
  const params = useSearchParams();
  const query = params.get('q') ?? '';
  const [filter, setFilter] = useState('all');

  const results = useMemo(() => {
    const products = query.trim() ? searchProducts(query, 300).map((hit) => hit.product) : [];
    return filter === 'all' ? products : products.filter((product) => product.category === filter);
  }, [query, filter]);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Search' }]}
        eyebrow="Search"
        title={query ? `Results for “${query}”` : 'Search REFLECT'}
        description={
          query
            ? `${results.length} ${results.length === 1 ? 'match' : 'matches'} across products, brands and categories.`
            : 'Start with a brand, a category, or a colour.'
        }
      />

      <section className="pb-20 md:pb-28">
        <div className="shell">
          <form
            action="/search"
            className="flex flex-wrap gap-2 border-y border-line py-6"
            role="search"
          >
            <label htmlFor="site-search" className="sr-only">
              Search products
            </label>
            <input
              id="site-search"
              name="q"
              defaultValue={query}
              placeholder="Search for brands, categories or products"
              className="h-12 w-full flex-1 rounded-btn border border-line bg-paper px-5 text-[14px] focus:border-ink focus:outline-none"
            />
            <button
              type="submit"
              className="h-12 rounded-btn border border-ink bg-ink px-8 text-[12px] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              Search
            </button>
          </form>

          {!query && (
            <div className="mt-8">
              <h2 className="ui-label">Popular searches</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTED_SEARCHES.map((term) => (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    className="rounded-btn border border-line px-4 py-2 text-[12px] uppercase tracking-[0.08em] transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {query && results.length > 0 && (
            <>
              <div className="mt-8">
                <FilterTabs items={FILTERS} active={filter} onChange={setFilter} />
              </div>
              <div className="mt-10 md:mt-12">
                <ProductGrid products={results.slice(0, 24)} columns={4} />
              </div>
              {results.length > 24 && (
                <p className="ui-meta mt-8 text-center">
                  Showing 24 of {results.length} matches. Refine your search to narrow it down.
                </p>
              )}
            </>
          )}

          {query && results.length === 0 && (
            <div className="mt-12 rounded-card bg-mist px-6 py-20 text-center">
              <h2 className="font-display text-sub uppercase">No matches</h2>
              <p className="ui-meta mx-auto mt-5 max-w-[420px]">
                Nothing found for “{query}”. Try a brand name like Puma or Nykd, or browse the categories
                below.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/women">Shop Women</ButtonLink>
                <ButtonLink href="/brands" variant="secondary">
                  All brands
                </ButtonLink>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Fallback"
            heading="Trending Right Now"
            description={`${PRODUCTS.length} products in the catalogue, ${TRENDING.length} worth a look.`}
          />
          <div className="mt-10 md:mt-12">
            <ProductCarousel products={TRENDING} />
          </div>
        </div>
      </section>
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[60vh] w-full" />}>
      <SearchResults />
    </Suspense>
  );
}