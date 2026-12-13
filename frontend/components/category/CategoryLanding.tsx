import Image from 'next/image';
import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DarkSection } from '@/components/ui/DarkSection';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PromoCard } from '@/components/ui/PromoCard';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Marquee } from '@/components/ui/Marquee';
import { getProductsByPlp } from '@/lib/catalog';
import { unsplash } from '@/data/images';
import { SITE } from '@/data/site';
import type { CategoryGroup } from '@/types';

/**
 * Shared layout for every top-level category route (/women, /men, /kids, ...):
 * hero, shop-by-category grid, product carousel, dark editorial band, promo row.
 */
export function CategoryLanding({ group }: { group: CategoryGroup }) {
  const featured = getProductsByPlp(group.subcategories[0].plp).slice(0, 8);
  const second = getProductsByPlp(group.subcategories[1]?.plp ?? group.subcategories[0].plp).slice(0, 8);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-paper">
        <Image
          src={unsplash(group.heroImage, 2000, 1200)}
          alt={`${group.title} on REFLECT`}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" aria-hidden />
        <div className="shell relative py-20 md:py-28 lg:py-36">
          <Breadcrumbs
            className="text-paper/60"
            items={[
              { label: 'Home', href: '/' },
              { label: group.title },
            ]}
          />
          <p className="mt-10 text-[11px] uppercase tracking-[0.24em] text-paper/70">{group.tagline}</p>
          <h1 className="mt-4 font-display text-[clamp(48px,9vw,140px)] uppercase leading-[0.82]">
            {group.title}
          </h1>
          <p className="mt-8 max-w-[520px] text-[14px] leading-relaxed text-paper/80">
            {group.description}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href={`/c/${group.subcategories[0].plp}`} variant="inverse">
              Shop {group.subcategories[0].title}
            </ButtonLink>
            <ButtonLink href="/sale" variant="secondary">
              Sale
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Shop by category"
            heading={`All of ${group.title}`}
            description={`${group.subcategories.length} categories, ${group.subcategories.length * 5}+ styles.`}
          />
          <div className="mt-10 grid grid-cols-2 gap-4 md:mt-12 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {group.subcategories.map((sub) => (
              <Link
                key={sub.slug}
                href={`/${group.key}/${sub.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-card bg-mist"
              >
                <Image
                  src={unsplash(sub.image, 700, 875)}
                  alt={sub.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-[700ms] ease-snap group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 pt-14">
                  <span className="block text-[13px] font-medium uppercase tracking-[0.1em] text-paper">
                    {sub.title}
                  </span>
                  <span className="mt-1 block text-[11px] text-paper/70">
                    {getProductsByPlp(sub.plp).length} styles
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={group.subcategories.map((sub) => sub.title)} />

      <section className="py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow={`New in ${group.subcategories[0].title}`}
            heading="Fresh Off The Rail"
            description="Restocked weekly. Sizes run small to 3XL on most lines."
          />
          <div className="mt-10 md:mt-12">
            <ProductGrid products={featured} columns={4} />
          </div>
          <div className="mt-10 text-center">
            <ButtonLink href={`/c/${group.subcategories[0].plp}`} variant="secondary">
              View all {group.subcategories[0].title.toLowerCase()}
            </ButtonLink>
          </div>
        </div>
      </section>

      <DarkSection
        heading={group.darkSection.heading}
        body={group.darkSection.body}
        cta={group.darkSection.cta}
        href={group.darkSection.href}
        image={unsplash(group.darkSection.image, 800, 1000)}
      />

      {second.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="shell">
            <SectionHeading
              eyebrow={`Best of ${group.subcategories[1]?.title ?? 'the edit'}`}
              heading="Most Loved"
              description="Highest rated by customers this month."
            />
            <div className="mt-10 md:mt-12">
              <ProductGrid products={second} columns={4} />
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            <PromoCard
              card={{
                title: `${group.title} · Under ₹999`,
                subtitle: 'Budget edits that still look expensive',
                cta: 'Shop the edit',
                href: '/sale',
                image: unsplash(group.subcategories[2]?.image ?? group.heroImage, 800, 1000),
                wide: false,
              }}
            />
            <PromoCard
              card={{
                title: `${group.title} · New In`,
                subtitle: 'The last seven days of arrivals',
                cta: 'See new arrivals',
                href: `/c/${group.subcategories[0].plp}?sort=new`,
                image: unsplash(group.subcategories[3]?.image ?? group.heroImage, 800, 1000),
                wide: false,
              }}
            />
            <PromoCard
              card={{
                title: `${group.title} · Luxe`,
                subtitle: 'Higher ticket, quieter palette',
                cta: 'Explore luxe',
                href: group.key === 'luxe' ? '/luxe' : '/brands',
                image: unsplash(group.subcategories[4]?.image ?? group.heroImage, 800, 1000),
                wide: false,
              }}
            />
          </div>
        </div>
      </section>

      <section className="border-t border-line py-14 md:py-20">
        <div className="shell">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-[clamp(28px,4vw,48px)] uppercase leading-[0.9]">
                {group.title}, without the noise
              </h2>
              <p className="ui-meta mt-4 max-w-[480px]">
                {SITE.tagline} Free shipping over ₹1499, 14-day returns, and no surprise fees at
                checkout.
              </p>
            </div>
            <ButtonLink href="/help-center" variant="ghost">
              Shipping & returns
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}