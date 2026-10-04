'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { inr, cx } from '@/lib/format';
import { useCartStore } from '@/store/useCart';
import { useWishlistStore } from '@/store/useWishlist';
import { toast } from '@/store/useToast';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  sizes?: string;
  className?: string;
  showBrand?: boolean;
}

/**
 * Gray rounded image box. Below: product name (left, bold 12px) + price (right).
 * On hover the image darkens and two stacked buttons appear centred.
 * Wishlist heart sits top-right.
 */
export function ProductCard({
  product,
  priority = false,
  sizes = '(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw',
  className,
  showBrand = true,
}: ProductCardProps) {
  const addToCart = useCartStore((state) => state.add);
  const wishlist = useWishlistStore((state) => state.slugs);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const saved = wishlist.includes(product.slug);

  const onAdd = () => {
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      price: product.price,
      mrp: product.mrp,
      image: product.images[0],
      size: product.sizes[0],
      color: product.colors[0]?.name ?? 'Default',
    });
    toast(`${product.name} added to bag`, { label: 'View bag', href: '/cart' });
  };

  return (
    <article className={cx('group relative flex flex-col', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-mist">
        <Link
          href={`/p/${product.slug}`}
          className="absolute inset-0 z-10"
          aria-label={`${product.name} by ${product.brand}, ${inr(product.price)}`}
        />

        <Image
          src={product.images[0]}
          alt={`${product.name} by ${product.brand}`}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover transition-transform duration-[600ms] ease-snap group-hover:scale-105"
        />

        {/* hover / focus scrim */}
        <div className="pointer-events-none absolute inset-0 z-20 hidden bg-ink/50 transition-opacity duration-300 group-focus-within:bg-ink/50 group-hover:block md:block" />

        {/* wishlist */}
        <button
          type="button"
          onClick={() => {
            toggleWishlist(product.slug);
            toast(saved ? 'Removed from wishlist' : 'Saved to wishlist');
          }}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={cx(
            'absolute right-3 top-3 z-30 grid h-9 w-9 place-items-center rounded-full border transition-colors duration-200',
            saved
              ? 'border-ink bg-ink text-paper'
              : 'border-line bg-paper/85 text-ink hover:border-ink hover:bg-ink hover:text-paper'
          )}
        >
          <Heart className={cx('h-4 w-4', saved && 'fill-current')} aria-hidden />
        </button>

        {/* discount pill */}
        {product.discount >= 40 && (
          <span className="absolute left-3 top-3 z-30 rounded-full bg-ink px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-paper">
            {product.discount}% off
          </span>
        )}

        {/* stacked CTAs */}
        <div className="absolute inset-x-0 bottom-4 z-30 hidden flex-col items-center gap-2 px-4 md:flex md:opacity-0 md:transition-all md:duration-300 md:group-hover:opacity-100 md:group-focus-within:opacity-100 md:translate-y-2 md:group-hover:translate-y-0 md:group-focus-within:translate-y-0">
          <button
            type="button"
            onClick={onAdd}
            className="w-full rounded-btn border border-paper bg-paper px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.1em] text-ink transition-colors duration-200 hover:bg-transparent hover:text-paper"
          >
            Add to Cart
          </button>
          <Link
            href={`/p/${product.slug}`}
            className="flex w-full items-center justify-center rounded-btn border border-ink bg-ink px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.1em] text-paper transition-colors duration-200 hover:bg-transparent hover:text-ink"
          >
            <ShoppingBag className="mr-2 h-3.5 w-3.5" aria-hidden />
            Buy Now
          </Link>
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {showBrand && (
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted">{product.brand}</p>
          )}
          <h3 className="truncate text-[12px] font-semibold leading-[1.4]">
            <Link href={`/p/${product.slug}`} className="transition-opacity hover:opacity-60">
              {product.name}
            </Link>
          </h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[13px] font-semibold">{inr(product.price)}</p>
          {product.mrp > product.price && (
            <p className="text-[11px] text-muted line-through">{inr(product.mrp)}</p>
          )}
        </div>
      </div>

      {/* mobile quick add */}
      <button
        type="button"
        onClick={onAdd}
        className="mt-3 w-full rounded-btn border border-line px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.1em] transition-colors hover:border-ink hover:bg-ink hover:text-paper md:hidden"
      >
        Add to Cart
      </button>
    </article>
  );
}

/** Single-line variant used inside dense rails and carousels. */
export function ProductRailCard({ product }: { product: Product }) {
  return (
    <ProductCard product={product} sizes="(max-width: 768px) 60vw, 22vw" className="shrink-0" />
  );
}