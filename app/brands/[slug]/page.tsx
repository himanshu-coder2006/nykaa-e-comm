import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BRAND_MAP, BRANDS } from '@/data/brands';
import { CATEGORIES } from '@/data/categories';
import { PRODUCTS, getFacets } from '@/lib/catalog';
import { unsplash } from '@/data/images';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ButtonLink } from '@/components/ui/Button';
import { DarkSection } from '@/components/ui/DarkSection';
import { Marquee } from '@/components/ui/Marquee';
import { Rating } from '@/components/ui/Rating';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductCarousel } from '@/components/product/ProductCarousel';

export function generateStaticParams() {
  return BRANDS.map((brand) => ({ slug: brand.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const brand = BRAND_MAP[params.slug];
  if (!brand) return { title: 'Brand not found' };

  const count = PRODUCTS.filter((product) => product.brand === brand.name).length;
  const title = `${brand.name} — Official Brand Store at REFLECT`;
  const description = `${brand.tagline} Shop ${count || 'the latest'} ${brand.name} styles on REFLECT. Free shipping over ₹1499, easy 14-day returns.`;
  return {
    title,
    description,
    alternates: { canonical: `/brands/${brand.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: unsplash(brand.image, 900, 675), alt: brand.name }],
    },
  };
}

export default function BrandPage({ params }: { params: { slug: string } }) {
  const brand = BRAND_MAP[params.slug];
  if (!brand) notFound();

  const products = PRODUCTS.filter((product) => product.brand === brand.name);
  const plps = Array.from(new Set(products.map((product) => product.plp)));
  const facetSource = plps[0] ? getFacets(plps[0]) : undefined;
  const averageRating = products.length
    ? products.reduce((sum, product) => sum + product.rating, 0) / products.length
    : 0;
  const otherBrands = BRANDS.filter((item) => item.slug !== brand.slug).slice(0, 6);
  const topPlp = plps[0];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-paper">
        <Image
          src={unsplash(brand.image, 2000, 1100)}
          alt={`${brand.name} on REFLECT`}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/25" aria-hidden />
        <div className="shell relative py-20 md:py-28">
          <Breadcrumbs
            className="text-paper/60"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Brands', href: '/brands' },
              { label: brand.name },
            ]}
          />
          <p className="mt-10 text-[11px] uppercase tracking-[0.24em] text-paper/70">{brand.letter} · REFLECT</p>
          <h1 className="mt-4 font-display text-[clamp(44px,8vw,120px)] uppercase leading-[0.85]">
            {brand.name}
          </h1>
          <p className="mt-6 max-w-[520px] text-[14px] leading-relaxed text-paper/80">{brand.about}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-[11px] uppercase tracking-[0.14em] text-paper/70">
            <span>
              <span className="text-paper">{products.length}</span> styles
            </span>
            {averageRating > 0 && (
              <span className="flex items-center gap-2">
                <Rating value={averageRating} reviews={0} className="text-paper" />{' '}
                <span className="text-paper">{averageRating.toFixed(1)} average</span>
              </span>
            )}
            <span>
              <span className="text-paper">{plps.length}</span> categories
            </span>
          </div>
          {topPlp && (
            <div className="mt-10">
              <ButtonLink href={`/c/${topPlp}`} variant="inverse" size="md">
                Shop {brand.name}
              </ButtonLink>
            </div>
          )}
        </div>
      </section>

      <Marquee items={[brand.name, brand.tagline, ...plps.slice(0, 3)]} />

      {products.length > 0 ? (
        <>
          <section className="py-16 md:py-24">
            <div className="shell">
              <SectionHeading
                eyebrow="Best sellers"
                heading={`${brand.name} Top Picks`}
                description="The styles that move fastest for this label."
              />
              <div className="mt-10 md:mt-12">
                <ProductGrid products={products.slice(0, 8)} columns={4} />
              </div>
            </div>
          </section>

          <DarkSection
            heading={`${brand.name}, in monochrome`}
            body={brand.about}
            cta={topPlp ? 'Shop the label' : 'Browse all brands'}
            href={topPlp ? `/c/${topPlp}` : '/brands'}
            image={unsplash(brand.image, 800, 1000)}
          />

          {products.length > 8 && (
            <section className="border-t border-line py-16 md:py-24">
              <div className="shell">
                <SectionHeading
                  eyebrow="More from the label"
                  heading="Keep Going"
                  description={`${products.length - 8} more styles from ${brand.name}.`}
                />
                <div className="mt-10 md:mt-12">
                  <ProductCarousel products={products.slice(8, 18)} />
                </div>
              </div>
            </section>
          )}

          {facetSource && facetSource.colors.length > 0 && (
            <section className="border-t border-line py-16 md:py-24">
              <div className="shell">
                <SectionHeading
                  eyebrow="Shop by colour"
                  heading="Palette"
                  description="Colours this brand actually delivers in stock."
                />
                <div className="mt-8 flex flex-wrap gap-3">
                  {facetSource.colors.map((color) => (
                    <Link
                      key={color.name}
                      href={topPlp ? `/c/${topPlp}?color=${encodeURIComponent(color.name)}` : '/brands'}
                      className="flex items-center gap-2.5 rounded-btn border border-line px-4 py-2.5 text-[12px] uppercase tracking-[0.08em] transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-line"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden
                      />
                      {color.name}
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      ) : (
        <section className="py-16 md:py-24">
          <div className="shell">
            <div className="rounded-card bg-mist px-6 py-20 text-center">
              <h2 className="font-display text-sub uppercase">Arriving soon</h2>
              <p className="ui-meta mx-auto mt-5 max-w-[420px]">
                {brand.name} is on the REFLECT roster but its styles have not been loaded into this demo
                catalogue yet.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/brands" variant="secondary">
                  All brands
                </ButtonLink>
                <ButtonLink href="/sale">See sale</ButtonLink>
              </div>
            </div>
          </div>
        </section>
      )}

      {brand.category.length > 0 && (
        <section className="border-t border-line py-16 md:py-24">
          <div className="shell">
            <SectionHeading eyebrow="Find them in" heading="Shop by Category" />
            <div className="mt-8 flex flex-wrap gap-3">
              {brand.category.map((key) => {
                const group = CATEGORIES.find((item) => item.key === key);
                if (!group) return null;
                return (
                  <Link
                    key={key}
                    href={group.route}
                    className="rounded-btn border border-line px-5 py-3 text-[12px] uppercase tracking-[0.1em] transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    {group.title}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading eyebrow="Also stocking" heading="Other Brands" />
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-6">
            {otherBrands.map((item) => (
              <Link
                key={item.slug}
                href={`/brands/${item.slug}`}
                className="rounded-card border border-line px-4 py-5 text-center transition-colors hover:border-ink hover:bg-mist"
              >
                <span className="block font-display text-[16px] uppercase leading-none">{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}