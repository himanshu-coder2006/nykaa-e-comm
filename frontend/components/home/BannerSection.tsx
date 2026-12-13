import { Banner } from './Banner';
import { fetchBanners } from '@/lib/serverFetch';

interface BannerSectionProps {
  placement?: string;
  heading?: string;
}

/**
 * Server component that fetches CMS banners for a placement and renders them.
 * Falls back to static promo cards when the backend is unreachable.
 */
export default async function BannerSection({ placement = 'home-promo', heading }: BannerSectionProps) {
  const { banners } = await fetchBanners(placement);

  if (!banners || banners.length === 0) return null;

  return (
    <section className="pb-8">
      {heading && (
        <div className="mb-6 flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-ink" aria-hidden />
          <h2 className="text-[20px] font-semibold uppercase tracking-[0.14em] text-ink">
            {heading}
          </h2>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {banners.map((banner) => (
          <Banner key={banner._id || banner.id || banner.title} banner={banner} />
        ))}
      </div>
    </section>
  );
}
