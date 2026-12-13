'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, MapPin, Plus, Tag, Truck, Lock } from '@/lib/icons';
import { OrderSummaryBox, useCartTotals } from '@/components/cart/OrderSummary';
import { Button, ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/common/PageHero';
import { ApiError } from '@/lib/api';
import { cx, inr } from '@/lib/format';
import { useCartStore } from '@/store/useCart';
import { useAuthStore } from '@/store/useAuth';
import { toast } from '@/store/useToast';
import { paymentService } from '@/lib/services';
import type { Address, PaymentMode } from '@/types';

declare global {
  interface Window {
    Razorpay: new (options: any) => {
      open: () => void;
      on: (event: string, callback: (response: any) => void) => void;
    };
  }
}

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

const FORM_FIELDS: Array<[string, string, string, string]> = [
  ['name', 'Full name', 'text', 'full'],
  ['phone', 'Phone', 'tel', '10'],
  ['line1', 'Address line 1', 'text', 'address-line1'],
  ['line2', 'Address line 2 (optional)', 'text', 'address-line2'],
  ['city', 'City', 'text', 'address-level2'],
  ['state', 'State', 'text', 'address-level1'],
];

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
  const [razorpayLoading, setRazorpayLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Refs are read synchronously so a second click in the same tick cannot slip through
  // before React has re-rendered the disabled button.
  const isSubmittingRef = useRef(false);
  const orderPlacedRef = useRef(false);
  const verifyingPaymentRef = useRef(false);
  const paymentPendingRef = useRef(false);
  const pendingOrderIdRef = useRef<string | null>(null);

  // A genuinely empty cart on a fresh visit gets one toast and a redirect. Once an
  // order is placed we clear the cart, so the ref suppresses that check on purpose.
  useEffect(() => {
    if (orderPlacedRef.current || isSubmittingRef.current) return;
    if (items.length === 0) {
      toast('Cart is empty', { id: 'cart-empty' });
      router.replace('/cart');
    }
  }, [items.length, router]);

  const activeAddress: Address | null =
    addresses.find((address) => address.id === selected) ?? addresses[0] ?? null;

  const handleInvalidSession = async (error: unknown) => {
    if (!(error instanceof ApiError) || error.status !== 401) return false;
    await useAuthStore.getState().logout();
    toast('Your session expired. Sign in again to continue checkout.', { id: 'checkout-session' });
    router.replace('/login?next=%2Fcheckout');
    return true;
  };

  const submitAddress = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) {
      toast('Sign in to add a delivery address', { id: 'signin-required' });
      router.push('/login?next=%2Fcheckout');
      return;
    }
    if (!/^\d{6}$/.test(form.pincode)) {
      toast('Enter a valid 6-digit pincode');
      return;
    }
    if (form.phone.replace(/\D/g, '').length !== 10) {
      toast('Enter a 10-digit phone number');
      return;
    }
    try {
      const created: any = await addAddress({
        name: form.name,
        phone: form.phone,
        line1: form.line1,
        line2: form.line2,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        type: 'Home',
      });
      setSelected(created.id || created._id);
      setShowForm(false);
      setForm(emptyForm);
      setStep(2);
      toast('Address saved');
    } catch (e: unknown) {
      if (!(await handleInvalidSession(e))) {
        toast(e instanceof Error ? e.message : 'Failed to save address');
      }
    }
  };

  // Single exit point for a successful order: flag first, then clear the cart,
  // then navigate. The flag keeps the empty-cart effect from firing on the clear.
  const completeOrder = () => {
    if (orderPlacedRef.current) return;
    orderPlacedRef.current = true;
    setOrderPlaced(true);
    clearCart();
    router.push('/order-success');
  };

  const releaseSubmitLock = () => {
    if (orderPlacedRef.current || paymentPendingRef.current) return;
    isSubmittingRef.current = false;
    setPlacing(false);
  };

  const createRazorpayOrder = async (orderId: string) => {
    setRazorpayLoading(true);
    try {
      const res: any = await paymentService.createRazorpayOrder(orderId);
      const { keyId, razorpayOrder } = res.data;
      const options: any = {
        key: keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'REFLECT',
        description: `Order #${razorpayOrder.receipt}`,
        order_id: razorpayOrder.id,
        handler: async (response: any) => {
          await verifyPayment(
            orderId,
            response.razorpay_order_id,
            response.razorpay_payment_id,
            response.razorpay_signature
          );
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: activeAddress?.phone || '',
        },
        theme: {
          color: '#111111',
        },
      };
      const rzp = new window.Razorpay(options);
      paymentPendingRef.current = true;
      rzp.open();
      rzp.on('payment.failed', async (response: any) => {
        await verifyPayment(
          orderId,
          response.razorpay_order_id,
          response.razorpay_payment_id,
          response.razorpay_signature,
          true
        );
      });
    } catch (e: any) {
      paymentPendingRef.current = false;
      toast(e?.message || 'Failed to initialize payment', { id: 'payment-error' });
    } finally {
      setRazorpayLoading(false);
    }
  };

  const verifyPayment = async (
    orderId: string,
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
    failed = false
  ) => {
    // Razorpay can invoke both the handler and payment.failed; verify once.
    if (verifyingPaymentRef.current || orderPlacedRef.current) return;
    verifyingPaymentRef.current = true;
    try {
      const payload = {
        orderId,
        razorpayOrderId,
        razorpayPaymentId: razorpayPaymentId || '',
        razorpaySignature: razorpaySignature || '',
      };
      await paymentService.verify(payload);
      if (failed) {
        toast('Payment failed', { id: 'payment-failed' });
        return; // keep the cart so the customer can retry; never fake a success
      }
      completeOrder();
    } catch (e: any) {
      toast(e?.message || 'Payment verification failed', { id: 'payment-error' });
    } finally {
      verifyingPaymentRef.current = false;
      paymentPendingRef.current = false;
      releaseSubmitLock();
    }
  };

  const submitOrder = async () => {
    // State alone is too slow for rapid double clicks: check the ref first.
    if (isSubmittingRef.current || orderPlacedRef.current) return;
    if (!activeAddress) {
      setStep(1);
      toast('Add a delivery address first', { id: 'address-required' });
      return;
    }
    if (!user) {
      toast('Please sign in to place your order', { id: 'signin-required' });
      router.push('/login?next=%2Fcheckout');
      return;
    }
    if (items.length === 0) {
      toast('Cart is empty', { id: 'cart-empty' });
      router.replace('/cart');
      return;
    }

    isSubmittingRef.current = true;
    setPlacing(true);
    try {
      // If payment initialisation/verification failed, retry the same order
      // instead of creating a duplicate.
      let orderId = pendingOrderIdRef.current;
      if (!orderId) {
        const couponCode = useCartStore.getState().coupon;
        const order: any = await placeOrder({
          items: items.map((line: any) => ({
            productId: (line as any).productId,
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
          ...(couponCode ? { couponCode } : {}),
        } as any);
        orderId = order?._id || order?.id;
        if (!orderId) throw new Error('Order could not be created');
        pendingOrderIdRef.current = orderId;
      }

      if (payment === 'razorpay') {
        // Cart stays intact until verifyPayment() confirms the payment.
        await createRazorpayOrder(orderId);
      } else {
        completeOrder();
      }
    } catch (e: unknown) {
      if (!(await handleInvalidSession(e))) {
        toast(e instanceof Error ? e.message : 'Failed to place order', { id: 'order-error' });
      }
    } finally {
      releaseSubmitLock();
    }
  };

  const renderEmptyState = () => (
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
              <ButtonLink href="/cart" variant="secondary">View bag</ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );

  const renderAddressStep = () => (
    <div>
      {!user ? (
        <div className="rounded-card border border-line bg-mist p-5">
          <p className="text-[13px] leading-relaxed text-muted">
            Sign in to your customer account to save a delivery address and place your order.
          </p>
          <ButtonLink href="/login?next=%2Fcheckout" className="mt-4">
            Sign in to continue
          </ButtonLink>
        </div>
      ) : (
        <>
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
              {FORM_FIELDS.map(([field, label, type, autoComplete]) => (
                <label key={field} className="flex flex-col gap-2">
                  <span className="ui-label">{label}</span>
                  <input
                    required
                    type={type}
                    autoComplete={autoComplete}
                    value={form[field as keyof typeof form]}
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
              {addresses.map((address: any) => {
                const active = (selected ?? addresses[0]?.id) === address.id;
                return (
                  <li key={address.id || address._id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(address.id || address._id);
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

          <Button className="mt-8" disabled={!activeAddress} onClick={() => setStep(2)}>
            Continue to payment
          </Button>
        </>
      )}
    </div>
  );

  const renderPaymentStep = () => (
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

      {payment === 'razorpay' && (
        <div className="mt-6 rounded-card border border-line p-5">
          <p className="flex items-center gap-2 text-[12px] uppercase tracking-[0.12em]">
            <Lock className="h-3.5 w-3.5" aria-hidden />
            Secure payment by Razorpay
          </p>
          <p className="ui-meta mt-2">
            You will be redirected to Razorpay to complete the payment. Amount: <span className="font-semibold">{inr(totals.total)}</span>
          </p>
          {razorpayLoading && (
            <div className="mt-4 flex justify-center">
              <div className="h-4 w-4 rounded-full border-2 border-line border-t-ink animate-spin" />
            </div>
          )}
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
        <Button
          onClick={submitOrder}
          size="lg"
          disabled={placing || razorpayLoading || orderPlaced}
        >
          {placing || razorpayLoading || orderPlaced
            ? 'Processing…'
            : `Place order · ${inr(totals.total)}`}
        </Button>
        <Button variant="ghost" size="lg" onClick={() => setStep(1)}>
          Change address
        </Button>
      </div>
    </div>
  );

  const renderReviewStep = () => (
    <div>
      <h2 className="font-display text-[26px] uppercase leading-none">Review</h2>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {items.map((line: any) => (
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
      <Button
        className="mt-8"
        size="lg"
        onClick={submitOrder}
        disabled={placing || orderPlaced}
      >
        {placing || orderPlaced ? 'Placing order…' : 'Place order'}
      </Button>
    </div>
  );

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
        description={user
          ? 'Three short steps to complete your secure order.'
          : 'Sign in to your customer account to securely complete checkout.'}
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
              {items.length === 0 && !orderPlaced && !lastOrder ? renderEmptyState() : null}
              {!orderPlaced && step === 1 && renderAddressStep()}
              {!orderPlaced && step === 2 && renderPaymentStep()}
              {!orderPlaced && step === 3 && renderReviewStep()}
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

