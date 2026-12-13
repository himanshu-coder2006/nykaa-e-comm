'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { PageHero } from '@/components/common/PageHero';
import { ProductGrid } from '@/components/product/ProductGrid';
import { FilterTabs } from '@/components/ui/FilterTabs';
import { SortSelect, useSort, type SortKey } from '@/components/product/SortSelect';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Marquee } from '@/components/ui/Marquee';
import { ProductCarousel } from '@/components/product/ProductCarousel';
import { getSaleProducts, PRODUCTS } from '@/lib/catalog';
import { unsplash } from '@/data/images';
import { SALE_TIERS } from '@/data/curated';

const BANDS = [
  { key: 'all', label: 'All Sale' },
  { key: '50', label: '50% & above' },
  { key: '40', label: '40% & above' },
  { key: '30', label: '30% & above' },
  { key: '20', label: '20% & above' },
];

const TIER_IMAGES = [
  '1519085360753-af0119f7cbe7',
  '1445205170230-053b83016050',
  '1552374196-c4e7ffc6e126',
  '1441986300917-64674bd600d8',
];

const SALE = getSaleProducts();

export default function SalePage() {
  const [band, setBand] = useState('all');
  const [sort, setSort] = useState<SortKey>('discount');

  const banded = useMemo(() => {
    const min = band === 'all' ? 0 : Number(band);
    return SALE.filter((product) => product.discount >= min);
  }, [band]);

  const products = useSort(banded, sort);
  const deepest = useSort(SALE, 'discount').slice(0, 8);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Sale' }]}
        eyebrow="Sale"
        title="The Sale Edit"
        description={`${SALE.length} styles marked down. No fake countdown, no fake scarcity — when a piece is gone, it is gone.`}
        image={unsplash('1483985988355-763728e1935b', 1200, 800)}
        imageAlt="Sale edit at REFLECT"
      />

      <Marquee />

      <section className="py-14 md:py-20">
        <div className="shell">
          <div className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-4">
            {SALE_TIERS.map((tier, index) => (
              <button
                key={tier.label}
                type="button"
                onClick={() =>
                  setBand(
                    tier.cap === 20 ? '20' : tier.label.replace(/[^\d]/g, '').slice(0, 2)
                  )
                }
                className="group relative aspect-[3/4] overflow-hidden rounded-card bg-mist text-left"
              >
                <Image
                  src={unsplash(TIER_IMAGES[index], 600, 800)}
                  alt={tier.label}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover transition-transform duration-[700ms] ease-snap group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5">
                  <span className="block font-display text-[26px] uppercase leading-none text-paper">
                    {tier.label}
                  </span>
                  <span className="mt-2 block text-[11px] uppercase tracking-[0.1em] text-paper/70">
                    {tier.blurb}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="mt-14 rounded-card bg-ink p-8 text-paper md:p-12">
            <div className="grid gap-8 md:grid-cols-2 md:items-center">
              <div>
                <h2 className="font-display text-[clamp(28px,4vw,52px)] uppercase leading-[0.9]">
                  Extra 10% off with REFLECT10
                </h2>
                <p className="mt-4 max-w-[420px] text-[13px] leading-relaxed text-paper/70">
                  Apply the coupon in your bag to take a further 10% off any order. It stacks with sale
                  prices and never stacks with another coupon.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 md:justify-end">
                <ButtonLink href="/cart" variant="inverse">
                  Go to bag
                </ButtonLink>
                <ButtonLink href="/c/women-westernwear" variant="secondary">
                  Shop women
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Marked down"
            heading={`${products.length} Styles On Sale`}
            description="Filter by discount band, sort however you like."
          />
          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <FilterTabs items={BANDS} active={band} onChange={setBand} ariaLabel="Discount bands" />
            <SortSelect value={sort} onChange={setSort} />
          </div>
          <div className="mt-10">
            {products.length === 0 ? (
              <p className="rounded-card bg-mist px-6 py-16 text-center text-[13px]">
                Nothing in this band right now. Try a lower discount.
              </p>
            ) : (
              <ProductGrid products={products.slice(0, 24)} columns={4} />
            )}
          </div>
          {products.length > 24 && (
            <p className="ui-meta mt-8 text-center">
              Showing 24 of {products.length} sale styles.
            </p>
          )}
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Deepest cuts"
            heading="Biggest Reductions"
            description="The heaviest markdowns across the store."
          />
          <div className="mt-10 md:mt-12">
            <ProductCarousel products={deepest} />
          </div>
          <p className="ui-meta mt-10 text-center">
            {PRODUCTS.length} styles in total · {SALE.length} on sale · free shipping over ₹1499
          </p>
        </div>
      </section>
    </>
  );
}