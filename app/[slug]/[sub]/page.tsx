import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ALL_SUBCATEGORIES, CATEGORY_MAP } from '@/data/categories';
import { BRANDS } from '@/data/brands';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ButtonLink } from '@/components/ui/Button';
import { CategoryCard } from '@/components/ui/CategoryCard';
import { DarkSection } from '@/components/ui/DarkSection';
import { Marquee } from '@/components/ui/Marquee';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductCarousel } from '@/components/product/ProductCarousel';
import { getFacets, getProductsByPlp, PRODUCTS } from '@/lib/catalog';
import { unsplash } from '@/data/images';
import { SITE } from '@/data/site';

const BRAND_SLUGS = new Map(BRANDS.map((brand) => [brand.name.toLowerCase(), brand.slug]));

const resolve = (category: string, sub: string) =>
  ALL_SUBCATEGORIES.find((entry) => entry.parentKey === category && entry.sub.slug === sub);

export function generateStaticParams() {
  return ALL_SUBCATEGORIES.map((entry) => ({
    slug: entry.parentKey,
    sub: entry.sub.slug,
  }));
}

export const dynamicParams = false;

export function generateMetadata({
  params,
}: {
  params: { slug: string; sub: string };
}): Metadata {
  const entry = resolve(params.slug, params.sub);
  if (!entry) return { title: 'Page not found' };

  const products = getProductsByPlp(entry.sub.plp);
  const brands = Array.from(new Set(products.map((product) => product.brand)));
  const title = `${entry.sub.title} — Buy ${entry.sub.title} Online at REFLECT`;
  const description = `${entry.sub.blurb} Shop ${products.length} ${entry.sub.title.toLowerCase()} styles from ${brands
    .slice(0, 4)
    .join(', ')} on REFLECT. Free shipping over ₹1499, 14-day returns.`;

  return {
    title,
    description,
    alternates: { canonical: `${entry.parentRoute}/${entry.sub.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: unsplash(entry.sub.image, 900, 675), alt: entry.sub.title }],
    },
  };
}

const GUIDES = [
  {
    title: 'How to choose the right fit',
    body: 'Every listing spells out whether a piece runs true to size, oversized or cropped. When in doubt, size up for outerwear and down for tailoring.',
  },
  {
    title: 'Fabric that lasts',
    body: 'We favour cotton, linen, viscose and recycled synthetics that survive more than one wash cycle. Composition is listed on every product page.',
  },
  {
    title: 'Styling in monochrome',
    body: 'One tone, three textures. A structured blazer over a ribbed tee and wide trousers reads sharper than any print.',
  },
  {
    title: 'Care and repair',
    body: 'Wash cold, dry in shade, iron on reverse. Eligible seams get free repairs for the first year.',
  },
];

export default function SubCategoryPage({
  params,
}: {
  params: { slug: string; sub: string };
}) {
  const entry = resolve(params.slug, params.sub);
  if (!entry) notFound();

  const { sub, parentTitle, parentRoute } = entry;
  const group = CATEGORY_MAP[entry.parentKey];
  const products = getProductsByPlp(sub.plp);
  const facets = getFacets(sub.plp);
  const brands = Array.from(new Set(products.map((product) => product.brand)));
  const plpSet = new Set(group.subcategories.map((item) => item.plp));

  const siblingTiles = group.subcategories
    .filter((sibling) => sibling.slug !== sub.slug)
    .slice(0, 4)
    .map((sibling) => ({
      title: sibling.title,
      href: `${parentRoute}/${sibling.slug}`,
      image: unsplash(sibling.image, 600, 750),
    }));

  const more = PRODUCTS.filter((product) => !plpSet.has(product.plp)).slice(0, 10);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-mist">
        <div className="grid md:grid-cols-12">
          <div className="order-2 flex flex-col justify-center px-[var(--shell-pad)] py-14 md:order-1 md:col-span-5 md:py-24">
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/' },
                { label: parentTitle, href: parentRoute },
                { label: sub.title },
              ]}
            />
            <h1 className="mt-8 font-display text-[clamp(38px,6vw,84px)] uppercase leading-[0.85]">
              {sub.title}
            </h1>
            <p className="mt-6 max-w-[440px] text-[14px] leading-relaxed text-muted">{sub.blurb}</p>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.12em] text-muted">
              <li>
                <span className="text-ink">{products.length}</span> styles
              </li>
              <li>
                <span className="text-ink">{brands.length}</span> brands
              </li>
              <li>
                <span className="text-ink">{facets.sizes.length}</span> sizes
              </li>
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href={`/c/${sub.plp}`} size="md">
                Shop all {sub.title}
              </ButtonLink>
              <ButtonLink href="/sale" variant="secondary" size="md">
                Sale
              </ButtonLink>
            </div>
          </div>
          <div className="relative order-1 h-[46vw] min-h-[280px] md:order-2 md:col-span-7 md:h-auto md:min-h-[520px]">
            <Image
              src={unsplash(sub.image, 1200, 1200)}
              alt={`${sub.title} at REFLECT`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 58vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <Marquee
        items={[sub.title, parentTitle, ...facets.colors.slice(0, 3).map((color) => color.name)]}
      />

      <section className="py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Featured"
            heading={`Top ${sub.title.toLowerCase()}`}
            description={`Hand-picked from ${products.length} styles currently in stock.`}
          />
          <div className="mt-10 md:mt-12">
            <ProductGrid products={products.slice(0, 8)} columns={4} />
          </div>
          <div className="mt-10 text-center">
            <ButtonLink href={`/c/${sub.plp}`} variant="secondary" size="md">
              View all {products.length} styles
            </ButtonLink>
          </div>
        </div>
      </section>

      <DarkSection
        heading={`The ${sub.title.toLowerCase()} edit`}
        body={`${sub.blurb} Built to be worn often, photographed honestly, and returned without argument.`}
        cta={`Shop ${sub.title}`}
        href={`/c/${sub.plp}`}
        image={unsplash(group.heroImage, 800, 1000)}
      />

      {brands.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="shell">
            <SectionHeading
              eyebrow="Shop by brand"
              heading="Brands in this edit"
              description="Every label we stock for this category."
            />
            <div className="mt-8 flex flex-wrap gap-2">
              {brands.map((brand) => {
                const slug = BRAND_SLUGS.get(brand.toLowerCase());
                const chip = (
                  <span className="inline-flex items-center gap-2 rounded-btn border border-line px-5 py-2.5 text-[12px] uppercase tracking-[0.08em] transition-colors hover:border-ink hover:bg-ink hover:text-paper">
                    {brand}
                  </span>
                );
                return slug ? (
                  <Link key={brand} href={`/brands/${slug}`} className="transition-opacity hover:opacity-70">
                    {chip}
                  </Link>
                ) : (
                  <span key={brand}>{chip}</span>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {more.length > 0 && (
        <section className="border-t border-line py-16 md:py-24">
          <div className="shell">
            <SectionHeading
              eyebrow="More to explore"
              heading="Pairs Well With"
              description="Similar cuts from neighbouring categories."
            />
            <div className="mt-10 md:mt-12">
              <ProductCarousel products={more} />
            </div>
          </div>
        </section>
      )}

      {siblingTiles.length > 0 && (
        <section className="border-t border-line py-16 md:py-24">
          <div className="shell">
            <SectionHeading eyebrow="Keep browsing" heading={`More ${parentTitle}`} />
            <div className="mt-10 grid grid-cols-2 gap-4 md:mt-12 md:grid-cols-4 md:gap-5">
              {siblingTiles.map((tile) => (
                <CategoryCard key={tile.title} tile={tile} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow={`${sub.title} guide`}
            heading={`How to shop ${sub.title.toLowerCase()}`}
            description={`Four things worth knowing before you add ${sub.title.toLowerCase()} to your bag.`}
          />
          <div className="mt-10 grid gap-px overflow-hidden rounded-card border border-line bg-line md:mt-12 md:grid-cols-2">
            {GUIDES.map((guide) => (
              <div key={guide.title} className="bg-paper p-6 md:p-8">
                <h3 className="text-[15px] font-semibold uppercase tracking-[0.06em]">{guide.title}</h3>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">{guide.body}</p>
              </div>
            ))}
          </div>
          <p className="ui-meta mt-10 max-w-[640px]">
            Still deciding? {SITE.name} offers free shipping over ₹1499 and a 14-day return window, so
            trying a size at home costs nothing.
          </p>
        </div>
      </section>
    </>
  );
}