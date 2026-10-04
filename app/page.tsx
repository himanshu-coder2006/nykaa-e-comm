import type { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import { PromoGrid } from '@/components/home/PromoGrid';
import { CollectionTabs } from '@/components/home/CollectionTabs';
import { CategoryRow } from '@/components/home/CategoryRow';
import { StyleTiles, BrandGuestlist, NavratriEdit } from '@/components/home/Edits';
import { SeoBlocks } from '@/components/home/SeoBlocks';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DarkSection } from '@/components/ui/DarkSection';
import { Marquee } from '@/components/ui/Marquee';
import { ButtonLink } from '@/components/ui/Button';
import { CATEGORY_MAP } from '@/data/categories';
import { unsplash } from '@/data/images';
import { SITE } from '@/data/site';

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  alternates: { canonical: '/' },
};

const women = CATEGORY_MAP.women;

export default function HomePage() {
  return (
    <>
      {/* a. hero */}
      <Hero />

      {/* b. marquee */}
      <Marquee />

      {/* c. promo grid */}
      <section className="py-14 md:py-20">
        <div className="shell">
          <SectionHeading
            eyebrow="Season 04"
            heading="Two Tall, Two Wide"
            description="Outerwear and tailoring up top, the everyday winter edit underneath. Four entry points into the season."
            className="mb-10 md:mb-14"
          />
          <PromoGrid />
        </div>
      </section>

      {/* d. our collection */}
      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Best of REFLECT"
            heading="Our Collection"
            description="Hoodies, caps, bags, outerwear and the accessories that finish them. Hover any tile for quick add."
          />
          <CollectionTabs />
        </div>
      </section>

      {/* e. cloth and footwear */}
      <section className="border-t border-line py-16 md:py-24">
        <div className="shell grid items-center gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-4">
            <p className="ui-meta max-w-[360px]">
              Everything from a single closet rail to a full winter floor: knits, shirting, denim,
              outerwear and the shoes that carry them. Built to be worn hard and washed often.
            </p>
            <ButtonLink href="/brands" variant="secondary" className="mt-8">
              All brands
            </ButtonLink>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <h2 className="text-section text-right">Cloth And Footwear Collection</h2>
          </div>
        </div>
      </section>

      {/* f. dark section */}
      <DarkSection
        heading={women.darkSection.heading}
        body={women.darkSection.body}
        cta={women.darkSection.cta}
        href={women.darkSection.href}
        image={unsplash(women.darkSection.image, 800, 1000)}
        imageAlt="Woman in a monochrome coat photographed in low winter light"
      />

      {/* g1. category row */}
      <section className="py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Shop by category"
            heading="Ten Doors"
            description="Westernwear, Indianwear, men, kids, home, footwear, lingerie, bags, activewear and jewellery."
          />
          <div className="mt-12">
            <CategoryRow />
          </div>
        </div>
      </section>

      <Marquee />

      {/* g2. styles to celebrate */}
      <StyleTiles />

      {/* g3. big brand guestlist */}
      <BrandGuestlist />

      {/* g4. navratri */}
      <NavratriEdit />

      {/* g5. seo accordion */}
      <SeoBlocks />
    </>
  );
}