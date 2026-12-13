import Link from 'next/link';
import { FOOTER_BRAND_LINKS, FOOTER_COLUMNS, SITE } from '@/data/site';
import { NewsletterForm } from '@/components/layout/NewsletterForm';
import { SocialIcon } from '@/components/ui/SocialIcon';

const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com', icon: 'instagram' as const },
  { label: 'X', href: 'https://x.com', icon: 'x' as const },
  { label: 'Facebook', href: 'https://facebook.com', icon: 'facebook' as const },
  { label: 'YouTube', href: 'https://youtube.com', icon: 'youtube' as const },
];

export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      {/* newsletter */}
      <div className="border-b border-paper/15">
        <div className="shell grid gap-10 py-14 md:grid-cols-12 md:gap-12 md:py-20">
          <div className="md:col-span-5">
            <p className="font-display text-sub uppercase leading-none">Stay In The Loop</p>
            <p className="ui-meta mt-5 max-w-[340px] text-paper/55">
              Drop your email for first access to drops, private sales and the occasional honest newsletter.
              No noise, unsubscribe any time.
            </p>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <NewsletterForm />
          </div>
        </div>
      </div>

      {/* link columns */}
      <div className="shell grid gap-10 py-14 md:grid-cols-12 md:gap-8 md:py-20">
        <div className="md:col-span-4">
          <Link href="/" className="font-display text-[42px] uppercase leading-none">
            Reflect
          </Link>
          <p className="ui-meta mt-5 max-w-[300px] text-paper/55">{SITE.tagline}</p>
          <div className="mt-7 flex gap-2">
            {SOCIALS.map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-btn border border-paper/25 transition-colors hover:bg-paper hover:text-ink"
              >
                <SocialIcon name={icon} />
              </a>
            ))}
          </div>
          <div className="mt-8 flex items-center gap-3">
            <a
              href="https://apps.apple.com"
              target="_blank"
              rel="noreferrer noopener"
              className="rounded-btn border border-paper/25 px-4 py-2.5 transition-colors hover:bg-paper hover:text-ink"
            >
              <span className="block text-[9px] uppercase tracking-[0.14em]">Download on the</span>
              <span className="block text-[13px] font-medium">App Store</span>
            </a>
            <a
              href="https://play.google.com"
              target="_blank"
              rel="noreferrer noopener"
              className="rounded-btn border border-paper/25 px-4 py-2.5 transition-colors hover:bg-paper hover:text-ink"
            >
              <span className="block text-[9px] uppercase tracking-[0.14em]">Get it on</span>
              <span className="block text-[13px] font-medium">Google Play</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:col-span-8 md:grid-cols-4">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading}>
              <Link href={column.href} className="font-display text-[20px] uppercase leading-none">
                {column.heading}
              </Link>
              <ul className="mt-5 space-y-2.5">
                {column.links.map((link) => (
                  <li key={`${column.heading}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-[12px] text-paper/55 transition-colors hover:text-paper"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* brand strip */}
      <div className="border-t border-paper/15">
        <div className="shell flex flex-wrap items-center gap-x-6 gap-y-3 py-6">
          <p className="ui-label text-paper/40">Popular brands</p>
          {FOOTER_BRAND_LINKS.map((brand) => (
            <Link
              key={brand.href}
              href={brand.href}
              className="text-[12px] uppercase tracking-[0.1em] text-paper/70 transition-colors hover:text-paper"
            >
              {brand.label}
            </Link>
          ))}
        </div>
      </div>

      {/* wordmark */}
      <div className="overflow-hidden border-t border-paper/15 px-[var(--shell-pad)] pt-8">
        <p
          aria-hidden
          className="select-none whitespace-nowrap text-center font-display leading-[0.8] tracking-[-0.02em]"
          style={{ fontSize: 'clamp(96px, 22vw, 340px)' }}
        >
          REFLECT
        </p>
      </div>

      {/* legal */}
      <div className="shell flex flex-col gap-3 border-t border-paper/15 py-6 md:flex-row md:items-center md:justify-between">
        <p className="text-[11px] uppercase tracking-[0.12em] text-paper/50">{SITE.copyright}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={`tel:${SITE.supportPhone.replace(/\s/g, '')}`}
            className="text-[11px] uppercase tracking-[0.12em] text-paper/70 transition-colors hover:text-paper"
          >
            Support: {SITE.supportPhone}
          </a>
          <Link href="/terms" className="text-[11px] uppercase tracking-[0.12em] text-paper/50 transition-colors hover:text-paper">
            Terms
          </Link>
          <Link href="/privacy" className="text-[11px] uppercase tracking-[0.12em] text-paper/50 transition-colors hover:text-paper">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}