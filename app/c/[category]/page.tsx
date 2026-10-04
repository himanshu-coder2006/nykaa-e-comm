import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getSubCategoryByPlp } from '@/data/categories';
import { getFacets, getProductsByPlp, PRODUCT_PLP_SLUGS } from '@/lib/catalog';
import { unsplash } from '@/data/images';
import { PageHero } from '@/components/common/PageHero';
import { PlpView } from '@/components/product/PlpView';
import { Marquee } from '@/components/ui/Marquee';
import { ProductGrid } from '@/components/product/ProductGrid';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getRelatedPlp } from '@/lib/plp';
import type { FacetValue } from '@/components/product/ProductFilters';

interface PageProps {
  params: { category: string };
}

export function generateStaticParams() {
  return PRODUCT_PLP_SLUGS.map((category) => ({ category }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const meta = getSubCategoryByPlp(params.category);
  if (!meta) return { title: 'Category not found' };

  const title = `${meta.sub.title} — ${meta.parentTitle}`;
  return {
    title,
    description: `${meta.sub.blurb} Shop ${meta.sub.title.toLowerCase()} from ${meta.parentTitle} at REFLECT. Free shipping over ₹1499, easy 14-day returns.`,
    alternates: { canonical: `/c/${params.category}` },
    openGraph: { title, description: meta.sub.blurb },
  };
}

export default function CategoryPage({ params }: PageProps) {
  const meta = getSubCategoryByPlp(params.category);
  if (!meta) notFound();

  const products = getProductsByPlp(meta.sub.plp);
  const facets = getFacets(meta.sub.plp) as FacetValue;
  const related = getRelatedPlp(meta.sub.plp, 4);

  return (
    <>
      <PageHero
        crumbs={[
          { label: 'Home', href: '/' },
          { label: meta.parentTitle, href: meta.parentRoute },
          { label: meta.sub.title },
        ]}
        eyebrow={`${meta.parentTitle} / ${meta.sub.title}`}
        title={meta.sub.title}
        description={meta.sub.blurb}
        meta={`${products.length} ${products.length === 1 ? 'product' : 'products'} · ${facets.brands.length} brands`}
        image={unsplash(meta.sub.image, 900, 675)}
        imageAlt={`${meta.sub.title} at REFLECT`}
      />

      <Marquee />

      <section className="py-10 md:py-14">
        <div className="shell">
          <Suspense fallback={<div className="skeleton h-96 rounded-card" />}>
            <PlpView products={products} facets={facets} />
          </Suspense>
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Keep looking"
            heading="You May Also Like"
            description="Adjacent categories with the same monochrome energy."
          />
          <div className="mt-10 md:mt-12">
            {related.length > 0 ? (
              <ProductGrid products={related} columns={4} />
            ) : (
              <p className="ui-meta">More recommendations coming soon.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}