import Image from 'next/image';
import Link from 'next/link';
import { cx } from '@/lib/format';
import type { TileData } from '@/types';

interface CategoryCardProps {
  tile: TileData;
  className?: string;
  size?: 'tile' | 'feature' | 'slim';
  priority?: boolean;
  ratio?: string;
}

/**
 * Light-gray rounded card with a product/model photo and a label anchored at the
 * bottom. Used for the category row, style tiles and navratri edits.
 */
export function CategoryCard({
  tile,
  className,
  size = 'tile',
  priority = false,
  ratio = 'aspect-[4/5]',
}: CategoryCardProps) {
  const labelSize =
    size === 'feature' ? 'text-[26px] md:text-[34px]' : size === 'slim' ? 'text-[18px]' : 'text-[20px]';

  return (
    <Link
      href={tile.href}
      className={cx(
        'group relative block overflow-hidden rounded-card bg-mist',
        'transition-transform duration-300 ease-snap hover:-translate-y-1',
        className
      )}
    >
      <div className={cx('relative w-full overflow-hidden', ratio)}>
        <Image
          src={tile.image}
          alt={tile.title}
          fill
          priority={priority}
          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 16vw"
          className="object-cover transition-transform duration-500 ease-snap group-hover:scale-105"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent p-4">
        <h3 className={cx('font-display uppercase leading-none text-paper', labelSize)}>{tile.title}</h3>
        {tile.caption && <p className="mt-1.5 text-[11px] uppercase tracking-[0.1em] text-paper/70">{tile.caption}</p>}
      </div>
    </Link>
  );
}

/** Compact horizontal card used inside mega menu / grids. */
export function CategoryCardRow({ tile }: { tile: TileData }) {
  return (
    <Link
      href={tile.href}
      className="group flex items-center gap-3 rounded-tab border border-line p-2 transition-colors hover:border-ink hover:bg-mist"
    >
      <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-btn bg-mist">
        <Image src={tile.image} alt="" fill sizes="48px" className="object-cover" />
      </div>
      <span className="text-[12px] font-medium uppercase tracking-[0.08em]">{tile.title}</span>
    </Link>
  );
}