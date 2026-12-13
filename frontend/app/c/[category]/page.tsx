import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  fetchCategoryByPlp,
  fetchAllPLPSlugs,
  fetchProducts,
  fetchFacets,
  fetchRelatedProducts,
} from '@/lib/serverFetch';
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

export async function generateStaticParams() {
  const plps = await fetchAllPLPSlugs();
  return plps.map((plp) => ({ category: plp }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await fetchCategoryByPlp(params.category);
  if (!category) return { title: 'Category not found' };

  const title = `${category.sub.title} — ${category.parentTitle}`;
  return {
    title,
    description: `${category.sub.blurb} Shop ${category.sub.title.toLowerCase()} from ${category.parentTitle} at REFLECT Fashion.`,
    alternates: { canonical: `/c/${params.category}` },
    openGraph: { title, description: category.sub.blurb },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: meta } = await fetchCategoryByPlp(params.category);
  if (!meta) notFound();

  // fetch live product data + facets from backend
  const { products: productsData } = await fetchProducts({ plp: meta.sub.plp });
  const { facets } = await fetchFacets({ plp: meta.sub.plp });

  const products = productsData || [];
  const facetsTyped = facets as unknown as FacetValue;

  // Live recommendations from the same category; the static catalogue is only
  // a build-time fallback when the API is not running.
  const { related: liveRelated } = await fetchRelatedProducts(meta.parentKey, '', 4);
  const related = liveRelated.length ? liveRelated : getRelatedPlp(meta.sub.plp, 4);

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
        meta={`${products.length} ${products.length === 1 ? 'product' : 'products'} · ${facetsTyped.brands.length} brands`}
        image={unsplash(meta.sub.image, 900, 675)}
        imageAlt={`${meta.sub.title} at REFLECT Fashion`}
      />

      <Marquee />

      <section className="py-10 md:py-14">
        <div className="shell">
          <Suspense fallback={<div className="skeleton h-96 rounded-card" />}>
            <PlpView products={products} facets={facetsTyped} />
          </Suspense>
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Keep looking"
            heading="You May Also Like"
            description="More pieces from this range, chosen to complete the edit."
          />
          <div className="mt-10 md:mt-12">
            {related.length > 0 ? (
              <ProductGrid products={related} columns={4} />
            ) : (
              <p className="ui-meta">No other products in this range right now.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
