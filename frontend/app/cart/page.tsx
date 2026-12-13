'use client';

import Link from 'next/link';
import { PageHero } from '@/components/common/PageHero';
import { CartLineItem } from '@/components/cart/CartLineItem';
import { CouponBox } from '@/components/cart/CouponBox';
import { OrderSummaryBox, useCartTotals } from '@/components/cart/OrderSummary';
import { ButtonLink } from '@/components/ui/Button';
import { ProductCarousel } from '@/components/product/ProductCarousel';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useCartStore } from '@/store/useCart';
import { getTrending } from '@/lib/catalog';
import { Marquee } from '@/components/ui/Marquee';

const SUGGESTIONS = getTrending(8);

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const totals = useCartTotals();

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Shopping Bag' }]}
        eyebrow="Your bag"
        title="Shopping Bag"
        description="Everything you have picked out, held in one place. Free shipping kicks in over ₹1499."
      />

      <section className="pb-16 md:pb-24">
        <div className="shell">
          {items.length === 0 ? (
            <div className="rounded-card bg-mist px-6 py-20 text-center">
              <h2 className="font-display text-sub uppercase">Your bag is empty</h2>
              <p className="ui-meta mx-auto mt-5 max-w-[400px]">
                Nothing here yet. Start with the monochrome edit — most people begin with outerwear and a
                good white tee.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/c/women-westernwear">Shop Women</ButtonLink>
                <ButtonLink href="/sale" variant="secondary">
                  View Offers
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <div className="flex items-baseline justify-between border-b border-line pb-4">
                  <h2 className="font-display text-[26px] uppercase leading-none">
                    {items.length} {items.length === 1 ? 'item' : 'items'}
                  </h2>
                  <Link
                    href="/wishlist"
                    className="text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
                  >
                    Move from wishlist
                  </Link>
                </div>
                <ul className="mt-6">
                  {items.map((line) => (
                    <CartLineItem key={`${line.slug}-${line.size}-${line.color}`} line={line} />
                  ))}
                </ul>
                <div className="mt-8">
                  <CouponBox subTotal={totals.subTotal} />
                </div>
              </div>

              <div className="lg:col-span-4 lg:col-start-9">
                <div className="lg:sticky lg:top-[100px]">
                  <OrderSummaryBox totals={totals}>
                    <ButtonLink href="/checkout" size="lg" fullWidth>
                      Proceed to Checkout
                    </ButtonLink>
                    <Link
                      href="/women"
                      className="mt-4 block text-center text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
                    >
                      Continue shopping
                    </Link>
                  </OrderSummaryBox>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {items.length === 0 && (
        <>
          <Marquee />
          <section className="py-16 md:py-24">
            <div className="shell">
              <SectionHeading
                eyebrow="Start here"
                heading="Most Added This Week"
                description="The pieces people keep coming back for."
              />
              <div className="mt-10 md:mt-12">
                <ProductCarousel products={SUGGESTIONS} />
              </div>
            </div>
          </section>
        </>
      )}

      {items.length > 0 && (
        <section className="border-t border-line py-16 md:py-24">
          <div className="shell">
            <SectionHeading
              eyebrow="Before you go"
              heading="Add One More Thing"
              description="A throw, a tote, a pair of socks. It all qualifies for free shipping."
            />
            <div className="mt-10 md:mt-12">
              <ProductCarousel products={SUGGESTIONS} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}