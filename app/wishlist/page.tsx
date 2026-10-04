'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { PageHero } from '@/components/common/PageHero';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProductCarousel } from '@/components/product/ProductCarousel';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useWishlistStore } from '@/store/useWishlist';
import { useCartStore } from '@/store/useCart';
import { toast } from '@/store/useToast';
import { getProductBySlug, getTrending } from '@/lib/catalog';
import { inr } from '@/lib/format';

const SUGGESTIONS = getTrending(8);

export default function WishlistPage() {
  const slugs = useWishlistStore((state) => state.slugs);
  const remove = useWishlistStore((state) => state.remove);
  const clear = useWishlistStore((state) => state.clear);
  const addToCart = useCartStore((state) => state.add);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setBooting(false), 120);
    return () => window.clearTimeout(timer);
  }, []);

  const products = slugs.map((slug) => getProductBySlug(slug)).filter(Boolean);

  const moveAllToCart = () => {
    let moved = 0;
    products.forEach((product) => {
      if (!product) return;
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
      remove(product.slug);
      moved += 1;
    });
    toast(moved > 0 ? `${moved} item${moved === 1 ? '' : 's'} moved to bag` : 'Nothing to move');
  };

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Wishlist' }]}
        eyebrow="Saved for later"
        title="Wishlist"
        description="Your shortlist. Move anything to the bag in one tap, or clear it and start over."
      />

      <section className="pb-16 md:pb-24">
        <div className="shell">
          {booting ? (
            <div className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <Skeleton className="aspect-[4/5] w-full" />
                  <div className="flex justify-between gap-3">
                    <div className="skeleton h-3 w-2/3 rounded-full" />
                    <div className="skeleton h-3 w-1/4 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-card bg-mist px-6 py-20 text-center">
              <h2 className="font-display text-sub uppercase">Nothing saved yet</h2>
              <p className="ui-meta mx-auto mt-5 max-w-[400px]">
                Tap the heart on any product to keep it here. Wishlists stay on this device.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/c/women-westernwear">Browse the edit</ButtonLink>
                <ButtonLink href="/brands" variant="secondary">
                  All brands
                </ButtonLink>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
                <p className="text-[12px] uppercase tracking-[0.12em] text-muted">
                  <span className="text-ink">{products.length}</span> saved item
                  {products.length === 1 ? '' : 's'}
                </p>
                <div className="flex gap-3">
                  <Button onClick={moveAllToCart} size="sm">
                    Move all to cart
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      clear();
                      toast('Wishlist cleared');
                    }}
                  >
                    Clear all
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-5 md:gap-y-10 lg:grid-cols-4">
                {products.map(
                  (product) =>
                    product && (
                      <article key={product.slug} className="group flex flex-col">
                        <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-mist">
                          <Link href={`/p/${product.slug}`} className="absolute inset-0 z-10" aria-label={product.name} />
                          <Image
                            src={product.images[0]}
                            alt={`${product.name} by ${product.brand}`}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            className="object-cover transition-transform duration-[600ms] ease-snap group-hover:scale-105"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              remove(product.slug);
                              toast('Removed from wishlist');
                            }}
                            aria-label={`Remove ${product.name} from wishlist`}
                            className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full border border-ink bg-ink text-paper transition-colors hover:bg-paper hover:text-ink"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden />
                          </button>
                          <div className="absolute inset-x-0 bottom-4 z-20 hidden flex-col items-center gap-2 px-4 md:flex md:opacity-0 md:transition-opacity md:duration-300 md:group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => {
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
                                remove(product.slug);
                                toast(`${product.name} moved to bag`);
                              }}
                              className="w-full rounded-btn border border-paper bg-paper px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:bg-transparent hover:text-paper"
                            >
                              Move to Cart
                            </button>
                            <Link
                              href={`/p/${product.slug}`}
                              className="flex w-full items-center justify-center rounded-btn border border-ink bg-ink px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.1em] text-paper transition-colors hover:bg-transparent hover:text-ink"
                            >
                              <ShoppingBag className="mr-2 h-3.5 w-3.5" aria-hidden />
                              Buy Now
                            </Link>
                          </div>
                        </div>
                        <div className="mt-3 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.14em] text-muted">{product.brand}</p>
                            <h3 className="truncate text-[12px] font-semibold">
                              <Link href={`/p/${product.slug}`} className="hover:opacity-60">
                                {product.name}
                              </Link>
                            </h3>
                          </div>
                          <p className="shrink-0 text-[13px] font-semibold">{inr(product.price)}</p>
                        </div>
                        <Button
                          className="mt-3 md:hidden"
                          variant="secondary"
                          onClick={() => {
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
                            remove(product.slug);
                            toast(`${product.name} moved to bag`);
                          }}
                        >
                          Move to Cart
                        </Button>
                      </article>
                    )
                )}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Popular now"
            heading="Trending This Week"
            description="What everyone else is saving."
          />
          <div className="mt-10 md:mt-12">
            <ProductCarousel products={SUGGESTIONS} />
          </div>
        </div>
      </section>
    </>
  );
}