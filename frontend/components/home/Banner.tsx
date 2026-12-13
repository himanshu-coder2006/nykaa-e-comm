'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cx } from '@/lib/format';

interface Banner {
  _id?: string;
  id?: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  placement?: string;
  isActive?: boolean;
  sortOrder?: number;
}

/**
 * A single CMS banner: full-bleed image with centered headline, subtitle and CTA.
 * Falls back gracefully when image/link are missing.
 */
export function Banner({ banner }: { banner: Banner }) {
  const href = banner.link || '/';
  const isExternal = href.startsWith('http');

  return (
    <section className="relative overflow-hidden rounded-cardlg bg-mist">
      {banner.image ? (
        <Image
          src={banner.image}
          alt={banner.title}
          fill
          sizes="(max-width: 768px) 100vw, 80vw"
          className="object-cover"
          priority
        />
      ) : (
        <div className="w-full h-[320px] md:h-[420px] bg-mist/60 flex items-center justify-center">
          <span className="text-muted text-[12px] uppercase tracking-[0.12em]">No banner image</span>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
      <div className="relative z-10 flex flex-col items-center justify-center gap-3 p-6 md:p-10 text-center text-paper">
        {banner.subtitle && (
          <p className="ui-label uppercase tracking-[0.16em] text-paper/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
            {banner.subtitle}
          </p>
        )}
        <h2 className="font-display text-[32px] md:text-[48px] uppercase leading-none tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
          {banner.title}
        </h2>
        {href && href !== '/' && (
          <Link
            href={href}
            passHref
            className={cx(
              'mt-4 inline-flex items-center justify-center rounded-btn border border-paper bg-paper px-6 py-2.5',
              'text-[13px] font-medium uppercase tracking-[0.12em] text-ink',
              'transition-colors duration-200 hover:bg-ink hover:text-paper',
              isExternal ? 'underline underline-offset-4' : ''
            )}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
          >
            Shop now
          </Link>
        )}
      </div>
    </section>
  );
}
