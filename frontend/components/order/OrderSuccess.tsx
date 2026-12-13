import Link from 'next/link';
import { Check, Package, Truck } from '@/lib/icons';
import { ButtonLink } from '@/components/ui/Button';
import { OrderSummaryBox } from '@/components/cart/OrderSummary';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductCarousel } from '@/components/product/ProductCarousel';
import { getTrending } from '@/lib/catalog';
import { inr } from '@/lib/format';
import type { Order } from '@/types';

const SUGGESTIONS = getTrending(8);

export function OrderSuccess({ order }: { order: Order }) {
  const totals = order.totals;
  const orderId = order.orderNumber || order.id;
  const paymentMode = typeof (order as any).payment === 'string' ? (order as any).payment : (order as any).payment?.mode;
  const paymentStatus = typeof (order as any).payment === 'object' ? (order as any).payment?.status : (order as any).paymentStatus;
  const paid = paymentStatus === 'paid' || (paymentMode && paymentMode !== 'cod' && paymentStatus !== 'pending');

  return (
    <>
      <section className="py-16 md:py-24">
        <div className="shell">
          <div className="mx-auto max-w-[640px] text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-ink">
              <Check className="h-7 w-7" aria-hidden />
            </span>
            <h1 className="mt-8 font-display text-[clamp(38px,6vw,72px)] uppercase leading-[0.9]">
              Order Confirmed
            </h1>
            <p className="ui-meta mx-auto mt-5 max-w-[440px]">
              Thanks for shopping REFLECT. We have sent a confirmation to your phone. Your parcel leaves our
              warehouse within 24 hours.
            </p>
            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.14em] text-muted">
              <span className="flex items-center gap-2">
                <Package className="h-3.5 w-3.5" aria-hidden />
                Order {orderId}
              </span>
              <span className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5" aria-hidden />
                {paymentMode === 'cod' ? 'Pay on delivery' : (paid ? 'Paid' : 'Payment pending')} · {inr(order.totals.total)}
              </span>
            </div>
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-[24px] uppercase leading-none">
                {order.items.length} {order.items.length === 1 ? 'item' : 'items'} on the way
              </h2>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {order.items.map((item, idx) => (
                  <li key={`${item.slug}-${item.size}-${item.color}-${idx}`} className="flex items-center justify-between gap-4 py-4">
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold">{item.name}</span>
                      <span className="mt-1 block text-[11px] uppercase tracking-[0.1em] text-muted">
                        {item.color || 'Default'} · {item.size || 'Free size'} · Qty {item.qty}
                      </span>
                    </span>
                    <span className="shrink-0 text-[13px] font-semibold">{inr(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 rounded-card bg-mist p-6">
                <h3 className="text-[12px] font-medium uppercase tracking-[0.12em]">Delivering to</h3>
                <p className="mt-3 text-[13px] leading-relaxed">
                  {order.address.name}
                  <br />
                  {order.address.line1}
                  {order.address.line2 ? `, ${order.address.line2}` : ''}
                  <br />
                  {order.address.city}, {order.address.state} {order.address.pincode}
                  <br />
                  {order.address.phone}
                </p>
                <p className="ui-meta mt-4">
                  Estimated delivery between Tue, 8 Sep and Thu, 10 Sep.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/account" variant="secondary">
                  Track in account
                </ButtonLink>
                <ButtonLink href="/" variant="ghost">
                  Continue shopping
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-4 lg:col-start-9">
              <OrderSummaryBox totals={totals} title="Payment Summary" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-24">
        <div className="shell">
          <SectionHeading
            eyebrow="Next up"
            heading="Complete the Order"
            description="Because one good thing rarely arrives alone."
          />
          <div className="mt-10 md:mt-12">
            <ProductCarousel products={SUGGESTIONS} />
          </div>
          <p className="mt-8 text-[11px] text-muted">
            Questions about this order?{' '}
            <Link href="/help-center" className="underline underline-offset-4 hover:text-ink">
              Visit the help centre
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}