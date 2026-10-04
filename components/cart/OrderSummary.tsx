'use client';

import { cx, inr } from '@/lib/format';
import { COUPONS, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, useCartStore } from '@/store/useCart';
import type { Totals } from '@/types';

export function useCartTotals(): Totals {
  const items = useCartStore((state) => state.items);
  const coupon = useCartStore((state) => state.coupon);

  const mrpTotal = items.reduce((sum, line) => sum + line.mrp * line.qty, 0);
  const subTotal = items.reduce((sum, line) => sum + line.price * line.qty, 0);
  const discount = mrpTotal - subTotal;

  const couponPercent = coupon ? COUPONS[coupon].percent : 0;
  const couponDiscount =
    coupon && (coupon !== 'MONO15' || subTotal >= 3000) ? Math.round((subTotal * couponPercent) / 100) : 0;

  const afterCoupon = subTotal - couponDiscount;
  const delivery = items.length === 0 || afterCoupon >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  return {
    mrpTotal,
    subTotal,
    discount,
    couponDiscount,
    delivery,
    total: afterCoupon + delivery,
  };
}

export function PriceRow({
  label,
  value,
  muted = false,
  strong = false,
  className,
}: {
  label: string;
  value: string;
  muted?: boolean;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div className={cx('flex items-baseline justify-between gap-4', className)}>
      <span className={cx('text-[12px] uppercase tracking-[0.1em]', muted ? 'text-muted' : 'text-ink')}>
        {label}
      </span>
      <span className={cx('tabular-nums', strong ? 'text-[18px] font-semibold' : 'text-[13px] font-medium')}>
        {value}
      </span>
    </div>
  );
}

export function OrderSummaryBox({
  totals,
  children,
  title = 'Price Details',
}: {
  totals: Totals;
  children?: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="rounded-card bg-mist p-6">
      <h2 className="font-display text-[24px] uppercase leading-none">{title}</h2>
      <div className="mt-6 space-y-3">
        <PriceRow label="MRP Total" value={inr(totals.mrpTotal)} />
        <PriceRow label="Discount on MRP" value={`− ${inr(totals.discount)}`} muted />
        {totals.couponDiscount > 0 && (
          <PriceRow label="Coupon savings" value={`− ${inr(totals.couponDiscount)}`} muted />
        )}
        <PriceRow
          label="Delivery"
          value={totals.delivery === 0 ? 'Free' : inr(totals.delivery)}
          muted={totals.delivery === 0}
        />
      </div>
      <div className="mt-5 border-t border-line pt-5">
        <PriceRow label="Total payable" value={inr(totals.total)} strong />
      </div>
      {totals.delivery > 0 && (
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          Add {inr(FREE_SHIPPING_THRESHOLD - (totals.subTotal - totals.couponDiscount))} more for free
          delivery.
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}