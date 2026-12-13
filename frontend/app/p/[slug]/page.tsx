import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  fetchProductBySlug,
  fetchAllProductSlugs,
  fetchRelatedProducts,
} from '@/lib/serverFetch';
import { getSubCategoryByPlp } from '@/data/categories';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProductDetail } from '@/components/product/ProductDetail';
import { ProductCarousel } from '@/components/product/ProductCarousel';
import { SectionHeading } from '@/components/ui/SectionHeading';

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await fetchAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { product } = await fetchProductBySlug(params.slug);
  if (!product) return { title: 'Product not found' };

  const title = `${product.name} — ${product.brand}`;
  const description = `${product.description} Price ₹${product.price} (MRP ₹${product.mrp}). ${product.discount}% off at REFLECT.`;
  return {
    title,
    description,
    alternates: { canonical: `/p/${product.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: product.images?.[0] || '', alt: `${product.name} by ${product.brand}` }],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { product } = await fetchProductBySlug(params.slug);
  if (!product) notFound();

  const meta = getSubCategoryByPlp(product.plp);
  const { related } = await fetchRelatedProducts(product.category, product.slug, 8);

  return (
    <>
      <section className="pb-12 pt-8 md:pb-16 md:pt-10">
        <div className="shell">
          <Breadcrumbs
            className="mb-8 md:mb-12"
            items={[
              { label: 'Home', href: '/' },
              ...(meta
                ? [
                    { label: meta.parentTitle, href: meta.parentRoute },
                    { label: meta.sub.title, href: meta.parentRoute },
                  ]
                : []),
              { label: product.name },
            ]}
          />
          <ProductDetail product={product} />
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Complete the look"
            heading="You May Also Like"
            description="Pieces that sit next to this one on the rail."
          />
          <div className="mt-10 md:mt-12">
            <ProductCarousel products={related} />
          </div>
        </div>
      </section>
    </>
  );
}
