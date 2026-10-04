'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LogOut, MapPin, Package, Trash2, User } from 'lucide-react';
import { PageHero } from '@/components/common/PageHero';
import { Button } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { FilterTabs } from '@/components/ui/FilterTabs';
import { useAuthStore } from '@/store/useAuth';
import { toast } from '@/store/useToast';
import { cx, inr } from '@/lib/format';

const DEMO_USER = {
  name: 'Aditi Sharma',
  email: 'aditi.sharma@example.com',
  phone: '9876543210',
  memberSince: '2023',
};

export default function AccountPage() {
  const user = useAuthStore((state) => state.user);
  const addresses = useAuthStore((state) => state.addresses);
  const orders = useAuthStore((state) => state.orders);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const removeAddress = useAuthStore((state) => state.removeAddress);
  const [tab, setTab] = useState('orders');

  const tabs = [
    { key: 'orders', label: 'Orders' },
    { key: 'profile', label: 'Profile' },
    { key: 'addresses', label: 'Addresses' },
  ];

  const active = user ?? DEMO_USER;

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Account' }]}
        eyebrow="Account"
        title={user ? `Hi, ${user.name.split(' ')[0]}` : 'Your Account'}
        description={
          user
            ? 'Orders, saved addresses and profile details — all in one quiet corner.'
            : 'Sign in to see saved addresses and order history. This demo lets you preview it without signing in.'
        }
      />

      <section className="pb-20 md:pb-28">
        <div className="shell">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-ink">
                <User className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <p className="text-[13px] font-semibold">{active.name}</p>
                <p className="text-[11px] text-muted">
                  {active.email} · Member since {active.memberSince}
                </p>
              </div>
            </div>
            {user ? (
              <Button
                variant="ghost"
                onClick={() => {
                  logout();
                  toast('Signed out');
                }}
              >
                <LogOut className="mr-2 h-3.5 w-3.5" aria-hidden />
                Sign out
              </Button>
            ) : (
              <Button
                onClick={() => {
                  login(DEMO_USER);
                  toast('Signed in as Aditi');
                }}
              >
                Sign in to demo account
              </Button>
            )}
          </div>

          <FilterTabs items={tabs} active={tab} onChange={setTab} />

          <div className="mt-10 md:mt-12">
            {tab === 'orders' && (
              <div>
                {orders.length === 0 ? (
                  <div className="rounded-card bg-mist px-6 py-20 text-center">
                    <h2 className="font-display text-sub uppercase">No orders yet</h2>
                    <p className="ui-meta mx-auto mt-5 max-w-[400px]">
                      Once you place an order it shows up here with tracking and invoice details.
                    </p>
                    <div className="mt-8 flex justify-center">
                      <ButtonLinkFallback />
                    </div>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {orders.map((order) => (
                      <li key={order.id} className="rounded-card border border-line p-6">
                        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
                          <div>
                            <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em]">
                              <Package className="h-3.5 w-3.5" aria-hidden />
                              {order.id}
                            </p>
                            <p className="mt-1 text-[11px] text-muted">
                              Placed {new Date(order.placedAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[15px] font-semibold">{inr(order.totals.total)}</p>
                            <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted">
                              {order.items.length} item{order.items.length === 1 ? '' : 's'}
                            </p>
                          </div>
                        </div>
                        <ul className="mt-4 space-y-2">
                          {order.items.map((item) => (
                            <li key={`${item.slug}-${item.size}-${item.color}`}>
                              <Link
                                href={`/p/${item.slug}`}
                                className="flex flex-wrap items-baseline justify-between gap-2 text-[12px] hover:opacity-60"
                              >
                                <span>{item.name}</span>
                                <span className="text-muted">
                                  {item.color} · {item.size} · Qty {item.qty}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <Link
                            href={`/p/${order.items[0]?.slug ?? ''}`}
                            className="text-[11px] uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-60"
                          >
                            Buy again
                          </Link>
                          <Link
                            href="/help-center"
                            className="text-[11px] uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-60"
                          >
                            Need help?
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'profile' && (
              <div className="grid max-w-[560px] gap-4">
                {(
                  [
                    ['Full name', active.name],
                    ['Email', active.email],
                    ['Phone', active.phone],
                    ['Member since', active.memberSince],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-2">
                    <span className="ui-label">{label}</span>
                    <input
                      defaultValue={value}
                      readOnly
                      className="h-11 rounded-btn border border-line bg-mist px-4 text-[13px] text-muted"
                    />
                  </div>
                ))}
                <p className="ui-meta mt-2">
                  Profile editing is read-only in this demo. Data stays in your browser.
                </p>
              </div>
            )}

            {tab === 'addresses' && (
              <div>
                {addresses.length === 0 ? (
                  <div className="rounded-card bg-mist px-6 py-16 text-center">
                    <h2 className="font-display text-sub uppercase">No saved addresses</h2>
                    <p className="ui-meta mx-auto mt-5 max-w-[420px]">
                      Addresses you enter at checkout are saved here for next time.
                    </p>
                    <div className="mt-8 flex justify-center">
                      <ButtonLinkFallback href="/checkout" label="Add at checkout" />
                    </div>
                  </div>
                ) : (
                  <ul className="grid gap-4 md:grid-cols-2">
                    {addresses.map((address) => (
                      <li
                        key={address.id}
                        className={cx('rounded-card border border-line p-6')}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em]">
                            <MapPin className="h-3.5 w-3.5" aria-hidden />
                            {address.type}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              removeAddress(address.id);
                              toast('Address removed');
                            }}
                            aria-label="Remove address"
                            className="grid h-8 w-8 place-items-center rounded-btn border border-line transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </div>
                        <p className="mt-3 text-[13px] font-medium">{address.name}</p>
                        <p className="mt-1 text-[12px] leading-relaxed text-muted">
                          {address.line1}
                          {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state}{' '}
                          {address.pincode}
                        </p>
                        <p className="mt-1 text-[12px] text-muted">{address.phone}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="mt-16 border-t border-line pt-10">
            <SectionHeading
              eyebrow="Need a hand"
              heading="We Answer Fast"
              description="Returns, refunds and everything else live in the help centre."
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/help-center"
                className="rounded-btn border border-ink bg-ink px-6 py-3 text-[12px] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-transparent hover:text-ink"
              >
                Help centre
              </Link>
              <Link
                href="/shipping-returns"
                className="rounded-btn border border-line px-6 py-3 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-ink"
              >
                Shipping & returns
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ButtonLinkFallback({ href = '/', label = 'Start shopping' }: { href?: string; label?: string }) {
  return (
    <Link
      href={href}
      className="rounded-btn border border-ink bg-ink px-6 py-3 text-[12px] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-transparent hover:text-ink"
    >
      {label}
    </Link>
  );
}