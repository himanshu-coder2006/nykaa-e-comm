'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Eye, Download } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminApi } from '@/lib/adminApi';
import { toast } from '@/store/useToast';
import {
  EmptyRow,
  formatDate,
  inr,
  ORDER_STATUSES,
  PageHeader,
  Panel,
  StatusPill,
} from '@/components/admin/ui';

interface Order {
  _id: string;
  orderNumber: string;
  user?: { name?: string; email?: string; phone?: string };
  status: string;
  payment?: { status?: string; mode?: string };
  totals?: { total?: number; subTotal?: number; delivery?: number; couponDiscount?: number; mrpTotal?: number; discount?: number };
  createdAt: string;
  items?: any[];
  address?: any;
  notes?: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res: any = await adminApi.orders({ page, limit: 20, status, search: query });
      setOrders(res.data || []);
      setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      setLastRefreshed(new Date());
    } catch (e: any) {
      setError(e?.message || 'Unable to load orders');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [page, status, query]);

  useEffect(() => { void load(); }, [load]);

  // Auto-refresh every 15 seconds so new website orders show up in admin
  useEffect(() => {
    const t = setInterval(() => { void load(true); }, 15000);
    return () => clearInterval(t);
  }, [load]);

  const openDetail = async (order: Order) => {
    setSelected(order);
    setDetailLoading(true);
    try {
      const res: any = await adminApi.order(order._id);
      setSelected(res.data || order);
    } catch {
      // keep list row data
    } finally {
      setDetailLoading(false);
    }
  };

  const changeStatus = async (order: Order, nextStatus: string) => {
    const previous = order.status;
    setOrders((current) => current.map((item) => item._id === order._id ? { ...item, status: nextStatus } : item));
    if (selected?._id === order._id) setSelected({ ...selected, status: nextStatus });
    try {
      await adminApi.updateOrderStatus(order._id, { status: nextStatus });
      toast(`Order ${order.orderNumber} → ${nextStatus}`);
    } catch (e: any) {
      setOrders((current) => current.map((item) => item._id === order._id ? { ...item, status: previous } : item));
      if (selected?._id === order._id) setSelected({ ...selected, status: previous });
      toast(e?.message || 'Status update failed');
    }
  };

  const cancel = async (order: Order) => {
    try {
      await adminApi.cancelOrder(order._id);
      toast(`Order ${order.orderNumber} cancelled`);
      await load();
    } catch (e: any) {
      toast(e?.message || 'Could not cancel order');
    }
  };

  const exportCsv = () => {
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    window.open(`${base}/admin/exports/orders.csv`, '_blank');
  };

  return (
    <>
      <PageHeader
        eyebrow="Commerce"
        title="Orders"
        description={`${pagination.total} order${pagination.total === 1 ? '' : 's'} in the system. ${lastRefreshed ? `Last refreshed ${lastRefreshed.toLocaleTimeString()}.` : ''} Auto-refreshes every 15s.`}
        action={
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => load()}><RefreshCw className="h-4 w-4 mr-2" aria-hidden />Refresh</Button>
            <Button variant="ghost" size="sm" onClick={exportCsv}><Download className="h-4 w-4 mr-2" aria-hidden />Export CSV</Button>
          </div>
        }
      />

      <Panel
        title="All orders"
        action={
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setQuery(search.trim());
            }}
          >
            <Input
              aria-label="Search orders"
              placeholder="Order or customer"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full sm:w-[210px]"
            />
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="h-10 border border-line bg-paper px-3 text-[12px] uppercase tracking-[0.08em] outline-none focus:border-ink"
            >
              <option value="">All statuses</option>
              {ORDER_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <Button type="submit" size="sm" className="h-10">Search</Button>
          </form>
        }
      >
        {error && <p className="border-b border-line bg-mist px-5 py-3 text-[12px]">{error}</p>}

        {loading ? (
          <div className="h-64 animate-pulse bg-mist/40" />
        ) : orders.length === 0 ? (
          <EmptyRow message="No orders found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Order', 'Customer', 'Items', 'Total', 'Payment', 'Placed', 'Status', ''].map((head) => (
                    <th key={head} className="ui-label px-4 py-3 font-medium">{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-b border-line last:border-0 hover:bg-mist/40">
                    <td className="px-4 py-4 text-[12px] font-medium">
                      <button type="button" onClick={() => openDetail(order)} className="underline underline-offset-4 hover:text-muted">
                        {order.orderNumber}
                      </button>
                    </td>
                    <td className="px-4 py-4 text-[12px]">
                      <span className="block">{order.user?.name || '—'}</span>
                      <span className="block text-[11px] text-muted">{order.user?.email || ''}</span>
                    </td>
                    <td className="px-4 py-4 text-[12px] text-muted">
                      {order.items?.length || 0}
                    </td>
                    <td className="px-4 py-4 text-[12px]">{inr(order.totals?.total || 0)}</td>
                    <td className="px-4 py-4"><StatusPill status={order.payment?.status || 'pending'} /></td>
                    <td className="px-4 py-4 text-[12px] text-muted">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-4">
                      <select
                        aria-label={`Status for ${order.orderNumber}`}
                        data-testid={`order-status-${order.orderNumber}`}
                        value={order.status}
                        onChange={(e) => changeStatus(order, e.target.value)}
                        className="h-9 border border-line bg-paper px-2 text-[11px] uppercase tracking-[0.08em] outline-none focus:border-ink"
                      >
                        {ORDER_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button type="button" onClick={() => openDetail(order)} aria-label={`View ${order.orderNumber}`} className="text-muted hover:text-ink"><Eye className="h-4 w-4" /></button>
                        {order.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => cancel(order)}
                            className="text-[10px] uppercase tracking-[0.12em] text-muted underline transition-colors hover:text-ink"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-4">
            <span className="ui-label">
              Page {pagination.page} of {pagination.pages}
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="ghost" size="sm" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        )}
      </Panel>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 px-4 py-10" role="dialog" aria-modal="true">
          <div className="w-full max-w-[860px] border border-line bg-paper p-6 shadow-2xl md:p-8">
            <div className="flex items-start justify-between border-b border-line pb-5">
              <div>
                <p className="ui-label">Order detail</p>
                <h2 className="mt-2 text-[28px] font-semibold leading-none">{selected.orderNumber}</h2>
                <p className="mt-2 text-[12px] text-muted">Placed {formatDate(selected.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => window.print()}>Print invoice</Button>
                <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="grid h-10 w-10 place-items-center border border-line text-[18px] hover:bg-ink hover:text-paper">×</button>
              </div>
            </div>

            {detailLoading ? <div className="h-40 animate-pulse bg-mist/40 mt-6" /> : (
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="border border-line p-4">
                  <p className="ui-label">Customer / Shipping</p>
                  <p className="mt-3 text-[13px] font-medium">{selected.address?.name || selected.user?.name || '—'}</p>
                  <p className="mt-1 text-[12px] text-muted">{selected.user?.email || ''} {selected.address?.phone || selected.user?.phone || ''}</p>
                  <p className="mt-2 text-[12px] text-muted leading-relaxed">
                    {[selected.address?.line1, selected.address?.line2, selected.address?.city, selected.address?.state, selected.address?.pincode].filter(Boolean).join(', ') || 'No address'}
                  </p>
                </div>
                <div className="border border-line p-4">
                  <p className="ui-label">Payment / Status</p>
                  <div className="mt-3 flex flex-wrap gap-2 items-center">
                    <StatusPill status={selected.status} />
                    <StatusPill status={selected.payment?.status || 'pending'} />
                    <span className="text-[11px] uppercase tracking-[0.1em] text-muted">{selected.payment?.mode || 'cod'}</span>
                  </div>
                  <div className="mt-4">
                    <label className="ui-label block mb-2">Update status</label>
                    <select
                      value={selected.status}
                      onChange={(e) => changeStatus(selected, e.target.value)}
                      className="h-10 border border-line bg-paper px-3 text-[12px] uppercase tracking-[0.08em] outline-none focus:border-ink"
                    >
                      {ORDER_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2 border border-line">
                  <div className="border-b border-line px-4 py-3 ui-label">Items</div>
                  <div className="divide-y divide-line">
                    {(selected.items || []).map((item: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between gap-4 px-4 py-3 text-[12px]">
                        <div className="min-w-0">
                          <p className="font-medium truncate">{item.name}</p>
                          <p className="text-muted mt-1">{item.brand || ''} · {item.color || 'Default'} · {item.size || 'Free'} · Qty {item.qty}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p>{inr(item.price || 0)}</p>
                          <p className="text-muted">MRP {inr(item.mrp || 0)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2 border border-line p-4 ml-auto w-full md:max-w-[340px]">
                  <p className="ui-label mb-3">Totals</p>
                  <div className="space-y-2 text-[12px]">
                    <div className="flex justify-between"><span className="text-muted">MRP</span><span>{inr(selected.totals?.mrpTotal || 0)}</span></div>
                    <div className="flex justify-between"><span className="text-muted">Discount</span><span>-{inr(selected.totals?.discount || 0)}</span></div>
                    <div className="flex justify-between"><span className="text-muted">Coupon</span><span>-{inr(selected.totals?.couponDiscount || 0)}</span></div>
                    <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{inr(selected.totals?.delivery || 0)}</span></div>
                    <div className="flex justify-between border-t border-line pt-2 font-semibold"><span>Total</span><span>{inr(selected.totals?.total || 0)}</span></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
