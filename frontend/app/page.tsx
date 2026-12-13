import type { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import BannerSection from '@/components/home/BannerSection';
import { PromoGrid } from '@/components/home/PromoGrid';
import { CollectionTabs } from '@/components/home/CollectionTabs';
import { CategoryRow } from '@/components/home/CategoryRow';
import { StyleTiles, BrandGuestlist, NavratriEdit } from '@/components/home/Edits';
import { SeoBlocks } from '@/components/home/SeoBlocks';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DarkSection } from '@/components/ui/DarkSection';
import { Marquee } from '@/components/ui/Marquee';
import { SITE } from '@/data/site';

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return (
    <>
      {/* a. hero */}
      <Hero />

      {/* b. CMS banners (home-promo placement) */}
      <BannerSection placement="home-promo" heading="Promotions" />

      {/* c. promo grid */}
      <PromoGrid />

      {/* c. collection tabs */}
      <CollectionTabs />

      {/* d. category row */}
      <CategoryRow />

      {/* e. style tiles */}
      <StyleTiles />

      {/* f. brand guestlist */}
      <BrandGuestlist />

      {/* g. navratri edit */}
      <NavratriEdit />

      {/* h. seo blocks */}
      <SeoBlocks />
    </>
  );
}