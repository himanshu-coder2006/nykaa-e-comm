import Image from 'next/image';
import Link from 'next/link';
import { BRANDS } from '@/data/brands';
import { NAV_LINKS } from '@/data/site';
import { unsplash } from '@/data/images';

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-paper">
      <Image
        src={unsplash('1512436991641-6745cdb1723f', 1600, 1000)}
        alt=""
        aria-hidden
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 to-ink" aria-hidden />

      <div className="shell relative flex min-h-[80vh] flex-col justify-center py-20">
        <p className="text-[11px] uppercase tracking-[0.24em] text-paper/60">Error 404</p>
        <h1 className="mt-5 font-display text-[clamp(64px,16vw,200px)] uppercase leading-[0.8]">
          Nothing Here
        </h1>
        <p className="mt-8 max-w-[460px] text-[14px] leading-relaxed text-paper/70">
          This page does not exist, or it sold out and took its URL with it. Try one of the routes below.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-btn border border-paper bg-paper px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:bg-transparent hover:text-paper"
          >
            Back to home
          </Link>
          <Link
            href="/search"
            className="rounded-btn border border-paper bg-transparent px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-paper hover:text-ink"
          >
            Search the store
          </Link>
        </div>

        <div className="mt-16 grid gap-10 border-t border-paper/15 pt-10 md:grid-cols-3">
          <div>
            <h2 className="ui-label text-paper/50">Shop</h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.slice(0, 6).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-paper/80 transition-opacity hover:opacity-50"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="ui-label text-paper/50">Categories</h2>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5">
              {['women', 'men', 'kids', 'home-living', 'luxe', 'gadgets-tech'].map((key) => (
                <li key={key}>
                  <Link
                    href={`/${key}`}
                    className="text-[13px] uppercase text-paper/80 transition-opacity hover:opacity-50"
                  >
                    {key.replace('-', ' ')}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="ui-label text-paper/50">Popular brands</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {BRANDS.slice(0, 10).map((brand) => (
                <Link
                  key={brand.slug}
                  href={`/brands/${brand.slug}`}
                  className="rounded-btn border border-paper/30 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.08em] transition-colors hover:border-paper"
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}