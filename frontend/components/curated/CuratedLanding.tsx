import Image from 'next/image';
import type { CuratedPage } from '@/data/curated';
import { getProductsByPlp } from '@/lib/catalog';
import { unsplash } from '@/data/images';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ButtonLink } from '@/components/ui/Button';
import { DarkSection } from '@/components/ui/DarkSection';
import { Marquee } from '@/components/ui/Marquee';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductCarousel } from '@/components/product/ProductCarousel';

/**
 * Shared layout for every curated/editorial route: /hidden-gems, /global-store,
 * /revolve, /fit-zone, /navratri-edit, /style-files, /sustainability.
 */
export function CuratedLanding({ page }: { page: CuratedPage }) {
  const products = page.plps.flatMap((plp) => getProductsByPlp(plp));
  const unique = Array.from(new Map(products.map((product) => [product.slug, product])).values());
  const featured = unique.slice(0, 8);
  const more = unique.slice(8, 18);
  const plpLinks = Array.from(new Set(products.map((product) => product.plp)));

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-paper">
        <Image
          src={unsplash(page.heroImage, 2000, 1200)}
          alt={page.title}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/25" aria-hidden />

        <div className="shell relative py-20 md:py-28 lg:py-32">
          <Breadcrumbs
            className="text-paper/60"
            items={[{ label: 'Home', href: '/' }, { label: page.title }]}
          />
          <p className="mt-10 text-[11px] uppercase tracking-[0.24em] text-paper/70">{page.eyebrow}</p>
          <h1 className="mt-4 font-display text-[clamp(44px,8vw,120px)] uppercase leading-[0.85]">
            {page.title}
          </h1>
          <p className="mt-6 max-w-[520px] text-[14px] leading-relaxed text-paper/80">{page.intro}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="#shop" variant="inverse" size="md">
              Shop the edit
            </ButtonLink>
            {plpLinks[0] && (
              <ButtonLink href={`/c/${plpLinks[0]}`} variant="secondary" size="md">
                View all {unique.length} styles
              </ButtonLink>
            )}
          </div>
        </div>
      </section>

      <Marquee items={[page.title, page.eyebrow, ...page.highlights.map((item) => item.title)]} />

      <section id="shop" className="scroll-mt-[80px] py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="The edit"
            heading="Shop The Page"
            description={`${unique.length} styles across ${plpLinks.length} categories.`}
          />
          <div className="mt-10 md:mt-12">
            <ProductGrid products={featured} columns={4} />
          </div>
          {more.length > 0 && (
            <div className="mt-14 md:mt-20">
              <ProductCarousel products={more} />
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="In focus"
            heading="Three Things To Know"
            description="The notes we would give you in store."
          />
          <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-5">
            {page.highlights.map((item) => (
              <div key={item.title} className="flex flex-col">
                <div className="group relative aspect-[4/3] overflow-hidden rounded-card bg-mist">
                  <Image
                    src={unsplash(item.image, 700, 525)}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-[700ms] ease-snap group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-5 font-display text-[24px] uppercase leading-none">{item.title}</h3>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DarkSection
        heading={page.title}
        body={page.intro}
        cta="Continue shopping"
        href={plpLinks[0] ? `/c/${plpLinks[0]}` : '/'}
        image={unsplash(page.highlights[0]?.image ?? page.heroImage, 800, 1000)}
      />

      <section className="py-16 md:py-24">
        <div className="shell max-w-[760px]">
          {page.seoBody.map((block) => (
            <div key={block.heading} className="mb-12 last:mb-0">
              <h2 className="font-display text-[clamp(24px,3.2vw,38px)] uppercase leading-[0.95]">
                {block.heading}
              </h2>
              <div className="mt-5 space-y-4">
                {block.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)} className="text-[14px] leading-relaxed text-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          ))}
          <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-10">
            <ButtonLink href="/brands">All brands</ButtonLink>
            <ButtonLink href="/help-center" variant="secondary">
              Help centre
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}