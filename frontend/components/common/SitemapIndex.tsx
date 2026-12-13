import Link from 'next/link';
import { PRODUCTS } from '@/lib/catalog';
import { ALL_SUBCATEGORIES, CATEGORIES } from '@/data/categories';
import { BRANDS } from '@/data/brands';
import { CURATED_PAGES } from '@/data/curated';
import { INFO_PAGES } from '@/data/content';
import { NAV_LINKS } from '@/data/site';

/** Human-readable route index at /sitemap (the machine version is /sitemap.xml). */
export function SitemapIndex() {
  const groups = [
    {
      title: 'Shop',
      links: [
        ...NAV_LINKS.map((link) => ({ label: link.label, href: link.href })),
        { label: 'Cart', href: '/cart' },
        { label: 'Wishlist', href: '/wishlist' },
        { label: 'Account', href: '/account' },
        { label: 'Search', href: '/search' },
      ],
    },
    {
      title: 'Categories',
      links: CATEGORIES.map((group) => ({ label: group.title, href: group.route })),
    },
    {
      title: 'Subcategories',
      links: ALL_SUBCATEGORIES.map((entry) => ({
        label: `${entry.parentTitle} · ${entry.sub.title}`,
        href: `${entry.parentRoute}/${entry.sub.slug}`,
      })),
    },
    {
      title: 'Brands',
      links: BRANDS.map((brand) => ({ label: brand.name, href: `/brands/${brand.slug}` })),
    },
    {
      title: 'Editorial',
      links: CURATED_PAGES.map((page) => ({ label: page.title, href: page.route })),
    },
    {
      title: 'Company',
      links: INFO_PAGES.map((page) => ({ label: page.title, href: `/${page.slug}` })),
    },
  ];

  return (
    <>
      <section className="border-b border-line py-14 md:py-20">
        <div className="shell">
          <h1 className="font-display text-[clamp(40px,7vw,88px)] uppercase leading-[0.85]">Sitemap</h1>
          <p className="ui-meta mt-6 max-w-[520px]">
            Every public route on REFLECT — {PRODUCTS.length} products, {BRANDS.length} brands,{' '}
            {ALL_SUBCATEGORIES.length} subcategories. The machine-readable version lives at{' '}
            <a href="/sitemap.xml" className="underline underline-offset-4 hover:text-ink">
              /sitemap.xml
            </a>
            .
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="shell grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.title}>
              <h2 className="ui-label border-b border-line pb-3">{group.title}</h2>
              <ul className="mt-4 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-muted transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}