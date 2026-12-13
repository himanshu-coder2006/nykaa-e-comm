'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight, 
  CircleDollarSign,
  Package,
  RefreshCw,
  ShoppingBag,
  UsersRound,
} from '@/lib/icons';
import { adminApi } from '@/lib/adminApi';
import { EmptyRow, formatDate, inr, Panel, StatCard, StatusPill } from '@/components/admin/ui';

interface DashboardOrder {
  _id: string;
  orderNumber: string;
  user?: { name?: string };
  status: string;
  totals?: { total?: number };
  createdAt: string;
}

interface LowStockItem {
  _id: string;
  sku: string;
  quantity: number;
  warehouse?: string;
  product?: { name?: string; slug?: string };
}

interface RevenueDay {
  _id: string;
  revenue: number;
}

interface DashboardData {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  revenue: number;
  pendingOrders: number;
  recentOrders: DashboardOrder[];
  lowStock: LowStockItem[];
  dailyRevenue: RevenueDay[];
}

const QUICK_LINKS = [
  { href: '/orders', label: 'Review orders', description: 'Track and fulfil customer orders', icon: ShoppingBag },
  { href: '/products', label: 'Manage catalogue', description: 'Update products and availability', icon: Package },
  { href: '/inventory', label: 'Check inventory', description: 'Review stock levels and SKUs', icon: ArrowUpRight },
];

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res: { data: DashboardData } = await adminApi.dashboard();
      setData(res.data);
      setError('');
      setLastRefreshed(new Date());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(() => { void load(); }, 15000);
    return () => clearInterval(timer);
  }, [load]);

  const dailyRevenue = data?.dailyRevenue || [];
  const maxRevenue = Math.max(...dailyRevenue.map((day) => Number(day.revenue) || 0), 1);

  return (
    <>
      <section className="relative mb-8 overflow-hidden rounded-2xl border border-white/10 bg-ink text-paper shadow-lg">
        <div className="relative grid gap-8 p-6 md:grid-cols-[1fr_auto] md:items-end md:p-9">
          <div className="max-w-2xl">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-paper/60">
              Reflect / Store overview
            </p>
            <h1 className="mt-4 font-display text-[46px] uppercase leading-[0.95] tracking-tight md:text-[64px]">
              Dashboard
            </h1>
            <p className="mt-4 max-w-xl text-[13px] leading-6 text-paper/70">
              Your store at a glance. Keep orders moving and stay ahead of catalogue and stock changes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <button
              type="button"
              onClick={() => void load()}
              disabled={refreshing}
              aria-label="Refresh dashboard"
              className="inline-flex h-11 items-center gap-2 border border-paper/40 px-4 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-paper hover:text-ink disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden />
              {refreshing ? 'Updating' : 'Refresh'}
            </button>
            <Link
              href="/orders"
              className="inline-flex h-11 items-center gap-2 bg-paper px-4 text-[11px] font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:bg-paper/80"
            >
              View orders <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-paper/15 px-6 py-3 text-[10px] uppercase tracking-[0.14em] text-paper/55 md:px-9">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-paper" aria-hidden />
            Auto-updates every 15 seconds
          </span>
          <span aria-live="polite">
            {lastRefreshed ? `Last updated ${lastRefreshed.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : 'Loading store data'}
          </span>
        </div>
      </section>

      {error && (
        <div role="alert" className="mb-6 flex flex-col gap-3 border-l-2 border-ink bg-paper px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px]">{error}</p>
          <button type="button" onClick={() => void load()} className="ui-label text-left underline underline-offset-4">
            Try again
          </button>
        </div>
      )}

      {!data && !error ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading dashboard data">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-[156px] animate-pulse border border-line bg-paper" />
          ))}
        </div>
      ) : data ? (
        <>
          <section aria-label="Store metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total orders"
              value={data.totalOrders}
              hint={`${data.pendingOrders} need attention`}
              icon={<ShoppingBag className="h-5 w-5" aria-hidden />}
            />
            <StatCard
              label="Total revenue"
              value={inr(data.revenue || 0)}
              hint="From paid orders"
              icon={<CircleDollarSign className="h-5 w-5" aria-hidden />}
            />
            <StatCard
              label="Products"
              value={data.totalProducts}
              hint="Across your catalogue"
              icon={<Package className="h-5 w-5" aria-hidden />}
            />
            <StatCard
              label="Customers"
              value={data.totalUsers}
              hint="Registered accounts"
              icon={<UsersRound className="h-5 w-5" aria-hidden />}
            />
          </section>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
            <Panel
              title="Latest orders"
              action={
                <Link href="/orders" className="ui-label inline-flex items-center gap-1 transition-colors hover:text-ink">
                  All orders <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              }
            >
              {data.recentOrders?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-line bg-mist/60">
                        {['Order', 'Customer', 'Status', 'Total', 'Placed'].map((head) => (
                          <th key={head} className="ui-label px-5 py-3 font-medium">{head}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentOrders.slice(0, 6).map((order) => (
                        <tr key={order._id} className="border-b border-line transition-colors last:border-0 hover:bg-mist/50">
                          <td className="px-5 py-4 text-[12px] font-medium">
                            <Link href="/orders" className="inline-flex items-center gap-1 hover:underline">
                              {order.orderNumber}
                              <ArrowUpRight className="h-3 w-3 text-muted" aria-hidden />
                            </Link>
                          </td>
                          <td className="px-5 py-4 text-[12px] text-muted">{order.user?.name || '—'}</td>
                          <td className="px-5 py-4"><StatusPill status={order.status} /></td>
                          <td className="px-5 py-4 text-[12px]">{inr(order.totals?.total || 0)}</td>
                          <td className="px-5 py-4 text-[12px] text-muted">{formatDate(order.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyRow message="No orders yet. New website orders will appear here." />
              )}
            </Panel>

            <Panel
              title="Stock watch"
              action={
                <Link href="/inventory" className="ui-label inline-flex items-center gap-1 transition-colors hover:text-ink">
                  Inventory <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              }
            >
              {data.lowStock?.length ? (
                <ul className="divide-y divide-line">
                  {data.lowStock.slice(0, 6).map((item) => (
                    <li key={item._id} className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-mist/50">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium">{item.product?.name || item.sku}</p>
                        <p className="ui-label mt-1 truncate">{item.product?.slug || item.warehouse || item.sku}</p>
                      </div>
                      <span className="shrink-0 border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-700">
                        {item.quantity} left
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyRow message="All stocked up. No low-stock items." />
              )}
            </Panel>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
            <Panel title="Revenue · last 7 days">
              {dailyRevenue.length ? (
                <div className="px-5 pb-5 pt-6">
                  <div className="flex h-[190px] items-end gap-3 border-b border-l border-line px-3 pb-3 sm:gap-5">
                    {dailyRevenue.map((day) => {
                      const revenue = Number(day.revenue) || 0;
                      const height = Math.max(4, Math.round((revenue / maxRevenue) * 100));
                      return (
                        <div key={day._id} className="flex h-full flex-1 flex-col items-center justify-end gap-3">
                          <div className="flex h-[148px] w-full max-w-[48px] items-end rounded-t-sm bg-mist">
                            <div
                              className="w-full rounded-t-sm bg-[#d3ae70] transition-[height] duration-300"
                              style={{ height: `${height}%` }}
                              title={`${day._id}: ${inr(revenue)}`}
                              role="img"
                              aria-label={`${day._id}: ${inr(revenue)}`}
                            />
                          </div>
                          <span className="text-[10px] text-muted">{day._id.slice(5).replace('-', '/')}</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-4 text-[11px] text-muted">Revenue is calculated from paid orders.</p>
                </div>
              ) : (
                <EmptyRow message="No paid sales in the last 7 days." />
              )}
            </Panel>

            <Panel title="Quick access">
              <div className="divide-y divide-line">
                {QUICK_LINKS.map(({ href, label, description, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-mist/60"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center border border-line text-muted transition-colors group-hover:border-ink group-hover:text-ink">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-medium">{label}</span>
                      <span className="mt-1 block text-[11px] text-muted">{description}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-ink" aria-hidden />
                  </Link>
                ))}
              </div>
            </Panel>
          </div>
        </>
      ) : null}
    </>
  );
}
