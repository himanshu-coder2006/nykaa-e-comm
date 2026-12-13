import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  fetchAllCategoryKeys,
  fetchCategoryByKey,
  fetchAllSubcategoryParams,
} from '@/lib/serverFetch';
import { INFO_PAGES, INFO_PAGE_MAP } from '@/data/content';
import { CURATED_PAGES, CURATED_PAGE_MAP } from '@/data/curated';
import { unsplash } from '@/data/images';
import { CategoryLanding } from '@/components/category/CategoryLanding';
import { CuratedLanding } from '@/components/curated/CuratedLanding';
import { InfoPageView } from '@/components/info/InfoPageView';
import { SitemapIndex } from '@/components/common/SitemapIndex';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/common/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Accordion } from '@/components/ui/Accordion';
import type { CategoryGroup } from '@/types';

type Route =
  | { kind: 'category'; page: CategoryGroup }
  | { kind: 'info'; slug: string }
  | { kind: 'curated'; slug: string }
  | { kind: 'sitemap' };

const CURATED_BY_SLUG = Object.fromEntries(CURATED_PAGES.map((page) => [page.slug, page]));

async function resolve(slug: string): Promise<Route | null> {
  if (slug === 'sitemap') return { kind: 'sitemap' };
  // Try backend categories first
  try {
    const { category } = await fetchCategoryByKey(slug);
    if (category) {
      const group: CategoryGroup = {
        key: category.key,
        route: category.route,
        title: category.title,
        navLabel: category.navLabel || category.title,
        tagline: category.tagline || '',
        description: category.description || '',
        heroImage: category.heroImage || '',
        heroImageGroup: category.heroImageGroup || '',
        subcategories: (category.subcategories || []).map((s: any) => ({
          slug: s.slug,
          title: s.title,
          plp: s.plp,
          blurb: s.blurb || '',
          image: s.image || '',
          imageGroup: s.imageGroup || '',
        })),
        darkSection: {
          heading: category.darkSection?.heading || '',
          body: category.darkSection?.body || '',
          cta: category.darkSection?.cta || '',
          href: category.darkSection?.href || '',
          image: category.darkSection?.image || '',
        },
      };
      return { kind: 'category', page: group };
    }
  } catch (e) {
    /* fall through to static */
  }
  if (INFO_PAGE_MAP[slug]) return { kind: 'info', slug };
  if (CURATED_BY_SLUG[slug]) return { kind: 'curated', slug };
  return null;
}

/** Every static root route: category landings + info pages + curated pages + sitemap. */
export async function generateStaticParams() {
  const categoryKeys = await fetchAllCategoryKeys();
  const subcategoryParams = await fetchAllSubcategoryParams();
  return [
    { slug: 'sitemap' },
    ...categoryKeys.map((key: string) => ({ slug: key })),
    ...INFO_PAGES.map((page: any) => ({ slug: page.slug })),
    ...CURATED_PAGES.map((page: any) => ({ slug: page.slug })),
  ];
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const route = await resolve(params.slug);
  if (!route) return { title: 'Page not found' };

  if (route.kind === 'category') {
    const group = route.page;
    const title = `${group.title} — Online Shopping at REFLECT`;
    return {
      title,
      description: group.description,
      alternates: { canonical: `/${group.key}` },
      openGraph: {
        title,
        description: group.description,
        images: [{ url: unsplash(group.heroImage, 900, 675), alt: group.title }],
      },
    };
  }

  if (route.kind === 'sitemap') {
    return {
      title: 'Sitemap — REFLECT',
      description: 'Every public route on REFLECT, grouped by section.',
      alternates: { canonical: '/sitemap' },
    };
  }

  if (route.kind === 'curated') {
    const page = CURATED_BY_SLUG[route.slug];
    const title = `${page.title} — REFLECT`;
    return {
      title,
      description: page.intro,
      alternates: { canonical: page.route },
      openGraph: { title, description: page.intro },
    };
  }

  const page = INFO_PAGE_MAP[route.slug];
  const title = `${page.title} — REFLECT`;
  return {
    title,
    description: page.intro,
    alternates: { canonical: `/${page.slug}` },
    openGraph: {
      title,
      description: page.intro,
      images: [{ url: unsplash(page.heroImage, 1200, 800), alt: page.title }],
    },
  };
}

export default async function RootSlugPage({ params }: { params: { slug: string } }) {
  const route = await resolve(params.slug);
  if (!route) notFound();

  if (route.kind === 'category') return <CategoryLanding group={route.page} />;
  if (route.kind === 'sitemap') return <SitemapIndex />;
  if (route.kind === 'curated') return <CuratedLanding page={CURATED_BY_SLUG[route.slug]} />;

  const page = INFO_PAGE_MAP[route.slug];
  const related = INFO_PAGES.filter((item) => item.slug !== page.slug).slice(0, 4);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: page.title }]}
        eyebrow={page.eyebrow}
        title={page.title}
        description={page.intro}
        image={unsplash(page.heroImage, 1200, 800)}
        imageAlt={page.title}
        meta={page.updated}
      />

      <section className="py-16 md:py-24">
        <div className="shell">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-8">
              <Breadcrumbs
                className="mb-10 lg:hidden"
                items={[{ label: 'Home', href: '/' }, { label: page.title }]}
              />
              <InfoPageView page={page} />

              {page.faq && page.faq.length > 0 && (
                <div className="mt-16 border-t border-line pt-12">
                  <h2 className="font-display text-[clamp(26px,3.5vw,40px)] uppercase leading-none">
                    Questions
                  </h2>
                  <Accordion
                    className="mt-8"
                    items={page.faq.map((item) => ({
                      title: item.q,
                      content: <p>{item.a}</p>,
                    }))}
                  />
                </div>
              )}
            </div>

            <aside className="lg:col-span-4">
              <div className="rounded-card bg-mist p-6">
                <h2 className="font-display text-[22px] uppercase leading-none">Keep reading</h2>
                <ul className="mt-5 divide-y divide-line">
                  {related.map((item) => (
                    <li key={item.slug}>
                      <LinkRow href={`/${item.slug}`}>{item.title}</LinkRow>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 space-y-3">
                  <ButtonLink href="/help-center" fullWidth>
                    Contact support
                  </ButtonLink>
                  <ButtonLink href="/shipping-returns" variant="secondary" fullWidth>
                    Shipping & returns
                  </ButtonLink>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Still browsing?"
            heading="Shop The Edit"
            description="Black, white and the occasional grey. Nothing else."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/women">Women</ButtonLink>
            <ButtonLink href="/men" variant="secondary">
              Men
            </ButtonLink>
            <ButtonLink href="/luxe" variant="secondary">
              Luxe
            </ButtonLink>
            <ButtonLink href="/sale" variant="secondary">
              Sale
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

function LinkRow({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 py-3 text-[13px] transition-opacity hover:opacity-60"
    >
      {children}
      <span aria-hidden>→</span>
    </Link>
  );
}