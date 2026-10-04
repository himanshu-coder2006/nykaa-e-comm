import Image from 'next/image';
import Link from 'next/link';
import { cx } from '@/lib/format';
import type { PromoCardData } from '@/types';

/**
 * Gray rounded promo card. Tall cards fill half the grid, wide cards fill a row.
 * The CTA is a white button anchored at the bottom centre of the card.
 */
export function PromoCard({ card, priority = false }: { card: PromoCardData; priority?: boolean }) {
  return (
    <Link
      href={card.href}
      className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-card bg-mist md:min-h-[440px]"
    >
      <Image
        src={card.image}
        alt={`${card.title} — ${card.subtitle}`}
        fill
        priority={priority}
        sizes={card.wide ? '(max-width: 768px) 100vw, 60vw' : '(max-width: 768px) 100vw, 30vw'}
        className="object-cover transition-transform duration-[600ms] ease-snap group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-ink/15 transition-colors duration-300 group-hover:bg-ink/30" />

      <div className="relative z-10 flex flex-col items-center gap-4 p-6 text-center md:p-8">
        <h3 className="font-display text-cardhead uppercase leading-[0.95] text-paper drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
          {card.title}
        </h3>
        <p className="max-w-[340px] text-[12px] uppercase tracking-[0.12em] text-paper/85">{card.subtitle}</p>
        <span
          className={cx(
            'mt-1 inline-flex items-center justify-center rounded-btn border border-paper bg-paper px-5 py-2.5',
            'text-[13px] font-medium uppercase tracking-[0.12em] text-ink',
            'transition-colors duration-200 group-hover:bg-ink group-hover:text-paper'
          )}
        >
          {card.cta}
        </span>
      </div>
    </Link>
  );
}