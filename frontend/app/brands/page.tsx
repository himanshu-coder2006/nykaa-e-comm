import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { fetchBrands, fetchAllBrandSlugs } from '@/lib/serverFetch';
import { unsplash } from '@/data/images';
import { PageHero } from '@/components/common/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DarkSection } from '@/components/ui/DarkSection';
import { ButtonLink } from '@/components/ui/Button';
import { BrandDirectory } from '@/components/brands/BrandDirectory';

export async function generateStaticParams() {
  const slugs = await fetchAllBrandSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { brands } = await fetchBrands();
  const names = brands.map((b: any) => b.name);
  const title = 'All Brands — Shop Online at REFLECT';
  const description = `Browse ${brands.length} labels on REFLECT: ${names.slice(0, 8).join(', ')} and more. Filter A–Z, shop by category, and find your next favourite.`;
  return {
    title,
    description,
    alternates: { canonical: '/brands' },
    openGraph: { title, description },
  };
}

export default async function BrandsPage() {
  const { brands } = await fetchBrands();
  const featured = (brands || []).slice(0, 6);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Brands' }]}
        eyebrow="Labels"
        title="All Brands"
        description={`${brands.length} brands, one palette. Filter A–Z or jump by category.`}
      />

      <section className="pb-16 md:pb-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Featured labels"
            heading="Start Here"
            description="The labels most people land on first."
          />
          <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-5">
            {featured.map((brand: any) => (
              <Link
                key={brand.slug}
                href={`/brands/${brand.slug}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-card bg-mist"
              >
                <Image
                  src={unsplash(brand.image, 700, 875)}
                  alt={`${brand.name} on REFLECT`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-[700ms] ease-snap group-hover:scale-105"
                />
                <span className="relative z-10 bg-gradient-to-t from-ink/85 to-transparent p-5 pt-16">
                  <span className="block font-display text-[26px] uppercase leading-none text-paper">
                    {brand.name}
                  </span>
                  <span className="mt-2 block text-[11px] uppercase tracking-[0.1em] text-paper/70">
                    {brand.tagline}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <DarkSection
        heading="Missing a label?"
        body="We add new brands every season. If something you love is not here yet, tell us and we will look at it."
        cta="Suggest a brand"
        href="/help-center"
        image={unsplash('1441986300917-64674bd600d8', 800, 1000)}
      />

      <BrandDirectory alphabet={featured.map((b: any) => b.name.charAt(0).toUpperCase()).sort()} />

      <section className="border-t border-line py-14 md:py-20">
        <div className="shell">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-[clamp(28px,4vw,48px)] uppercase leading-[0.9]">
                Rather browse by category?
              </h2>
              <p className="ui-meta mt-4 max-w-[480px]">
                Every brand page is also reachable from the category it belongs to.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/women">Women</ButtonLink>
              <ButtonLink href="/men" variant="secondary">
                Men
              </ButtonLink>
              <ButtonLink href="/luxe" variant="secondary">
                Luxe
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
