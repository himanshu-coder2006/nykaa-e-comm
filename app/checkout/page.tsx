'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, MapPin, Plus, Tag, Truck } from 'lucide-react';
import { OrderSummaryBox, useCartTotals } from '@/components/cart/OrderSummary';
import { Button, ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/common/PageHero';
import { cx, inr } from '@/lib/format';
import { useCartStore } from '@/store/useCart';
import { useAuthStore } from '@/store/useAuth';
import { toast } from '@/store/useToast';
import type { Address, PaymentMode } from '@/types';

const PAYMENTS: { id: PaymentMode; label: string; note: string }[] = [
  { id: 'upi', label: 'UPI', note: 'GPay, PhonePe, Paytm' },
  { id: 'card', label: 'Card', note: 'Visa, Mastercard, RuPay' },
  { id: 'cod', label: 'Cash on delivery', note: 'Pay when it arrives' },
];

const emptyForm = {
  name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
};

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clear);
  const totals = useCartTotals();
  const user = useAuthStore((state) => state.user);
  const addresses = useAuthStore((state) => state.addresses);
  const addAddress = useAuthStore((state) => state.addAddress);
  const placeOrder = useAuthStore((state) => state.placeOrder);
  const lastOrder = useAuthStore((state) => state.lastOrder);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [payment, setPayment] = useState<PaymentMode>('upi');
  const [placing, setPlacing] = useState(false);

  const activeAddress: Address | null =
    addresses.find((address) => address.id === selected) ?? addresses[0] ?? null;

  const submitAddress = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(form.pincode)) {
      toast('Enter a valid 6-digit pincode');
      return;
    }
    if (form.phone.replace(/\D/g, '').length !== 10) {
      toast('Enter a 10-digit phone number');
      return;
    }
    const created = addAddress({
      name: form.name,
      phone: form.phone,
      line1: form.line1,
      line2: form.line2,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      type: 'Home',
    });
    setSelected(created.id);
    setShowForm(false);
    setForm(emptyForm);
    setStep(2);
    toast('Address saved');
  };

  const submitOrder = () => {
    if (!activeAddress) {
      setStep(1);
      toast('Add a delivery address first');
      return;
    }
    setPlacing(true);
    window.setTimeout(() => {
      placeOrder({
        items: items.map((line) => ({
          slug: line.slug,
          name: line.name,
          brand: line.brand,
          qty: line.qty,
          size: line.size,
          color: line.color,
          price: line.price,
          mrp: line.mrp,
          image: line.image,
        })),
        totals,
        address: activeAddress,
        payment,
      });
      clearCart();
      router.push('/order-success');
    }, 900);
  };

  if (items.length === 0 && !lastOrder) {
    return (
      <>
        <PageHero
          crumbs={[{ label: 'Home', href: '/' }, { label: 'Checkout' }]}
          eyebrow="Checkout"
          title="Checkout"
        />
        <section className="pb-24">
          <div className="shell">
            <div className="rounded-card bg-mist px-6 py-20 text-center">
              <h2 className="font-display text-sub uppercase">Nothing to check out</h2>
              <p className="ui-meta mx-auto mt-5 max-w-[400px]">
                Your bag is empty. Add a few pieces and come back.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/c/women-westernwear">Shop Women</ButtonLink>
                <ButtonLink href="/cart" variant="secondary">
                  View bag
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Cart', href: '/cart' },
          { label: 'Checkout' },
        ]}
        eyebrow={`${user?.name ? `Hi ${user.name.split(' ')[0]}` : 'Guest'} · Secure checkout`}
        title="Checkout"
        description="Three short steps. No account needed, no card stored."
      />

      <section className="pb-20 md:pb-28">
        <div className="shell">
          <ol className="mb-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-6 text-[11px] uppercase tracking-[0.14em]">
            {(['Address', 'Payment', 'Review'] as const).map((label, index) => {
              const n = (index + 1) as 1 | 2 | 3;
              const state = step === n ? 'text-ink' : step > n ? 'text-ink' : 'text-muted';
              return (
                <li key={label} className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => n < step && setStep(n)}
                    className={cx('flex items-center gap-2 transition-opacity hover:opacity-60', state)}
                  >
                    <span
                      className={cx(
                        'grid h-6 w-6 place-items-center rounded-full border text-[10px]',
                        step > n ? 'border-ink bg-ink text-paper' : 'border-ink'
                      )}
                    >
                      {step > n ? <Check className="h-3 w-3" aria-hidden /> : n}
                    </span>
                    {label}
                  </button>
                  {index < 2 && <span className="h-px w-8 bg-line" aria-hidden />}
                </li>
              );
            })}
          </ol>

          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              {step === 1 && (
                <div>
                  <div className="flex items-baseline justify-between">
                    <h2 className="font-display text-[26px] uppercase leading-none">Delivery address</h2>
                    <button
                      type="button"
                      onClick={() => setShowForm((value) => !value)}
                      className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden />
                      {showForm ? 'Close' : 'Add new'}
                    </button>
                  </div>

                  {showForm && (
                    <form
                      onSubmit={submitAddress}
                      className="mt-6 grid gap-3 rounded-card border border-line p-5 md:grid-cols-2"
                    >
                      {(
                        [
                          ['name', 'Full name', 'text', 'full'],
                          ['phone', 'Phone', 'tel', '10'],
                          ['line1', 'Address line 1', 'text', 'address-line1'],
                          ['line2', 'Address line 2 (optional)', 'text', 'address-line2'],
                          ['city', 'City', 'text', 'address-level2'],
                          ['state', 'State', 'text', 'address-level1'],
                        ] as const
                      ).map(([field, label, type, autoComplete]) => (
                        <label key={field} className="flex flex-col gap-2">
                          <span className="ui-label">{label}</span>
                          <input
                            required
                            type={type}
                            autoComplete={autoComplete}
                            value={form[field]}
                            onChange={(event) => setForm({ ...form, [field]: event.target.value })}
                            className="h-11 rounded-btn border border-line bg-paper px-4 text-[13px] focus:border-ink focus:outline-none"
                          />
                        </label>
                      ))}
                      <label className="flex flex-col gap-2">
                        <span className="ui-label">Pincode</span>
                        <input
                          required
                          inputMode="numeric"
                          maxLength={6}
                          autoComplete="postal-code"
                          value={form.pincode}
                          onChange={(event) =>
                            setForm({ ...form, pincode: event.target.value.replace(/\D/g, '') })
                          }
                          className="h-11 rounded-btn border border-line bg-paper px-4 text-[13px] focus:border-ink focus:outline-none"
                        />
                      </label>
                      <div className="md:col-span-2">
                        <Button type="submit">Save & continue</Button>
                      </div>
                    </form>
                  )}

                  {addresses.length === 0 && !showForm ? (
                    <p className="ui-meta mt-6">No saved addresses yet.</p>
                  ) : (
                    <ul className="mt-6 grid gap-3 md:grid-cols-2">
                      {addresses.map((address) => {
                        const active = (selected ?? addresses[0]?.id) === address.id;
                        return (
                          <li key={address.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelected(address.id);
                                setStep(2);
                              }}
                              className={cx(
                                'w-full rounded-card border p-5 text-left transition-colors',
                                active ? 'border-ink bg-mist' : 'border-line hover:border-ink'
                              )}
                            >
                              <span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em]">
                                <MapPin className="h-3.5 w-3.5" aria-hidden />
                                {address.name}
                              </span>
                              <span className="mt-2 block text-[12px] leading-relaxed text-muted">
                                {address.line1}
                                {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state}{' '}
                                {address.pincode}
                              </span>
                              <span className="mt-1 block text-[12px] text-muted">{address.phone}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <Button
                    className="mt-8"
                    disabled={!activeAddress}
                    onClick={() => setStep(2)}
                  >
                    Continue to payment
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="font-display text-[26px] uppercase leading-none">Payment method</h2>
                  {activeAddress && (
                    <p className="ui-meta mt-3 flex items-start gap-2">
                      <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                      Delivering to {activeAddress.line1}, {activeAddress.city} {activeAddress.pincode}
                    </p>
                  )}

                  <div className="mt-6 grid gap-3 md:grid-cols-3">
                    {PAYMENTS.map((option) => {
                      const active = payment === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setPayment(option.id)}
                          aria-pressed={active}
                          className={cx(
                            'rounded-card border p-5 text-left transition-colors',
                            active ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink'
                          )}
                        >
                          <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">
                            {option.label}
                          </span>
                          <span className={cx('mt-2 block text-[11px]', active ? 'text-paper/70' : 'text-muted')}>
                            {option.note}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {payment === 'upi' && (
                    <div className="mt-6 rounded-card bg-mist p-5">
                      <p className="flex items-center gap-2 text-[12px] uppercase tracking-[0.12em]">
                        <Tag className="h-3.5 w-3.5" aria-hidden />
                        Scan and pay
                      </p>
                      <p className="ui-meta mt-2">
                        A mock UPI intent of {inr(totals.total)} would open in your UPI app. Nothing is
                        actually charged.
                      </p>
                      <div className="skeleton mt-4 h-40 w-full rounded-card" />
                    </div>
                  )}

                  {payment === 'card' && (
                    <div className="mt-6 grid gap-3 rounded-card border border-line p-5 md:grid-cols-2">
                      {['Card number', 'Name on card', 'Expiry', 'CVV'].map((label) => (
                        <label key={label} className="flex flex-col gap-2">
                          <span className="ui-label">{label}</span>
                          <input
                            disabled
                            placeholder="•••• •••• •••• ••••"
                            className="h-11 rounded-btn border border-line bg-mist px-4 text-[13px] text-muted"
                          />
                        </label>
                      ))}
                      <p className="ui-meta md:col-span-2">
                        Card entry is disabled in this demo. Choose UPI or cash on delivery.
                      </p>
                    </div>
                  )}

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button onClick={submitOrder} size="lg" disabled={placing}>
                      {placing ? 'Placing order…' : `Place order · ${inr(totals.total)}`}
                    </Button>
                    <Button variant="ghost" size="lg" onClick={() => setStep(1)}>
                      Change address
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="font-display text-[26px] uppercase leading-none">Review</h2>
                  <ul className="mt-6 divide-y divide-line border-y border-line">
                    {items.map((line) => (
                      <li key={`${line.slug}-${line.size}-${line.color}`} className="flex items-center justify-between gap-4 py-4">
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold">{line.name}</span>
                          <span className="mt-1 block text-[11px] uppercase tracking-[0.1em] text-muted">
                            {line.color} · {line.size} · Qty {line.qty}
                          </span>
                        </span>
                        <span className="shrink-0 text-[13px] font-semibold">{inr(line.price * line.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-8" size="lg" onClick={submitOrder} disabled={placing}>
                    {placing ? 'Placing order…' : 'Place order'}
                  </Button>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 lg:col-start-9">
              <div className="lg:sticky lg:top-[100px]">
                <OrderSummaryBox totals={totals}>
                  <ul className="space-y-2 text-[11px] text-muted">
                    <li className="flex justify-between gap-3">
                      <span>Payment</span>
                      <span className="text-ink">{PAYMENTS.find((p) => p.id === payment)?.label}</span>
                    </li>
                    <li className="flex justify-between gap-3">
                      <span>Delivery</span>
                      <span className="text-ink">3–6 working days</span>
                    </li>
                    <li className="flex justify-between gap-3">
                      <span>Returns</span>
                      <span className="text-ink">14 days</span>
                    </li>
                  </ul>
                </OrderSummaryBox>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
