'use client';

import { useState } from 'react';
import { Tag, X } from '@/lib/icons';
import { COUPONS, useCartStore } from '@/store/useCart';
import { cx } from '@/lib/format';
import { toast } from '@/store/useToast';

/** Coupon field. Codes mirror the seeded admin coupons (REFLECT10, STYLE15). */
export function CouponBox({ subTotal }: { subTotal: number }) {
  const coupon = useCartStore((state) => state.coupon);
  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const key = code.trim().toUpperCase();
    const found = COUPONS[key];
    if (!found) {
      setError('That code is not valid. Try REFLECT10.');
      return;
    }
    if (key === 'REFLECT10' && subTotal < 499) {
      setError('REFLECT10 needs a subtotal of ₹499 or more.');
      return;
    }
    if (key === 'STYLE15' && subTotal < 5000) {
      setError('STYLE15 needs a subtotal of ₹5,000 or more.');
      return;
    }
    setError(null);
    setCode('');
    applyCoupon(key);
    toast(`${key} applied — ${found.label}`);
  };

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-btn border border-ink px-4 py-3">
        <span className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.1em]">
          <Tag className="h-3.5 w-3.5" aria-hidden />
          {coupon} · {COUPONS[coupon].label}
        </span>
        <button
          type="button"
          onClick={() => {
            applyCoupon(null);
            toast('Coupon removed');
          }}
          aria-label="Remove coupon"
          className="grid h-6 w-6 place-items-center rounded-full transition-colors hover:bg-mist"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="coupon" className="ui-label">
        Coupon
      </label>
      <div className="mt-3 flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(event) => {
            setCode(event.target.value.toUpperCase());
            setError(null);
          }}
          placeholder="REFLECT10"
          aria-invalid={Boolean(error)}
          className={cx(
            'h-11 w-full rounded-btn border bg-paper px-4 text-[13px] uppercase tracking-[0.1em] focus:outline-none',
            error ? 'border-ink' : 'border-line focus:border-ink'
          )}
        />
        <button
          type="submit"
          className="shrink-0 rounded-btn border border-ink bg-ink px-5 text-[12px] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-paper hover:text-ink"
        >
          Apply
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-[11px] text-ink">
          {error}
        </p>
      ) : (
        <p className="mt-2 text-[11px] text-muted">Try REFLECT10 for 10% off above ₹499.</p>
      )}
    </form>
  );
}