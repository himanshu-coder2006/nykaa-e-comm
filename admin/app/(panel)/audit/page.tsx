'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Search, Clock, Filter, ArrowLeft, ArrowRight } from '@/lib/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminApi } from '@/lib/adminApi';
import { formatDate } from '@/components/admin/ui';
import { EmptyRow, PageHeader, Panel } from '@/components/admin/ui';

interface Change {
  field: string;
  from: any;
  to: any;
}

interface Actor {
  refId?: string;
  name: string;
  email: string;
  role: string;
  kind: string;
}

interface AuditLog {
  _id: string;
  actor: Actor;
  action: string;
  entity: string;
  entityId: string;
  entityLabel: string;
  changes: Change[];
  before: any;
  after: any;
  meta: any;
  ip: string;
  userAgent: string;
  createdAt: string;
}

interface AuditResponse {
  success: boolean;
  data: {
    items: AuditLog[];
    total: number;
    page: number;
    pages: number;
  };
}

const DEFAULT_PAGE_SIZE = 25;

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [entity, setEntity] = useState('');
  const [action, setAction] = useState('');
  const [actor, setActor] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const mounted = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res: AuditResponse = await adminApi.auditLogs({
        page,
        limit,
        entity: entity || undefined,
        action: action || undefined,
        actor: actor || undefined,
        from: from || undefined,
        to: to || undefined,
        q: q || undefined,
      });
      if (!mounted.current) return;
      setLogs(res.data.items || []);
      setPagination(res.data || { page: 1, pages: 1, total: 0 });
    } catch (e: any) {
      if (!mounted.current) return;
      setError(e?.message || 'Unable to load audit logs');
      setLogs([]);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [page, limit, entity, action, actor, from, to, q]);

  useEffect(() => {
    mounted.current = true;
    void load();
    return () => { mounted.current = false; };
  }, [load]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void) => {
    setter(e.target.value);
    setPage(1);
  };

  const changesPreview = (changes: Change[]) => {
    if (!changes || changes.length === 0) return <span className="text-muted">—</span>;
    return (
      <ul className="text-[11px] text-muted space-y-1 max-w-[260px]">
        {changes.slice(0, 6).map((c, i) => (
          <li key={i} className="flex gap-1.5">
            <span className="font-medium">{c.field}</span>{' → '}
            <span>{mask(c.from)}</span> <span className="text-paper/40">→</span> <span>{mask(c.to)}</span>
          </li>
        ))}
        {changes.length > 6 && <li className="text-paper/40">+{changes.length - 6} more</li>}
      </ul>
    );
  };

  const mask = (v: any) => {
    if (v === null || v === undefined) return '—';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
  };

  const actorName = (a: Actor) => a.name || a.email || 'system';
  const actorKindColor = (kind: string) => {
    if (kind === 'admin') return 'text-ink';
    if (kind === 'user') return 'text-emerald-700';
    return 'text-muted';
  };

  return (
    <>
      <PageHeader
        eyebrow="Governance"
        title="Audit log"
        description="Immutable trail of admin actions. Read-only — entries cannot be edited or deleted."
        action={
          <Button variant="ghost" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className="h-4 w-4 mr-2" /> {loading ? 'Refreshing…' : 'Refresh'}
          </Button>
        }
      />
      {error && (
        <p className="mb-6 border-l-2 border-ink bg-paper px-4 py-3 text-[12px]">{error}</p>
      )}
      <Panel title="Audit trail">
        <div className="px-5 py-4 grid gap-3 md:grid-cols-4">
          <div className="col-span-4 md:col-span-2">
            <label className="ui-label block mb-1">Search action / entity</label>
            <Input
              className="mt-1 w-full"
              value={q}
              onChange={(e) => handleChange(e, setQ)}
              placeholder="e.g. update, settings, admin@example.com"
            />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="ui-label block mb-1">Entity</label>
            <Input className="mt-1 w-full" value={entity} onChange={(e) => handleChange(e, setEntity)} placeholder="all" />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="ui-label block mb-1">Action</label>
            <Input className="mt-1 w-full" value={action} onChange={(e) => handleChange(e, setAction)} placeholder="all" />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="ui-label block mb-1">Actor (email)</label>
            <Input className="mt-1 w-full" value={actor} onChange={(e) => handleChange(e, setActor)} placeholder="all" />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="ui-label block mb-1">From</label>
            <Input className="mt-1 w-full" type="date" value={from} onChange={(e) => handleChange(e, setFrom)} />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label className="ui-label block mb-1">To</label>
            <Input className="mt-1 w-full" type="date" value={to} onChange={(e) => handleChange(e, setTo)} />
          </div>
          <div className="col-span-2 md:col-span-1 flex items-end">
            <Button size="sm" onClick={load} disabled={loading} className="w-full">
              <Search className="h-4 w-4 mr-2" /> Apply
            </Button>
          </div>
          <div className="col-span-2 md:col-span-1 flex items-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => { setEntity(''); setAction(''); setActor(''); setFrom(''); setTo(''); setQ(''); setPage(1); void load(); }} className="w-full">
              <Filter className="h-4 w-4 mr-2" /> Clear
            </Button>
          </div>
          <div className="col-span-2 md:col-span-1 flex items-end">
            <select className="mt-1 h-11 w-full border border-line px-3 text-[12px] bg-paper" value={String(limit)} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); void load(); }}>
              {[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n} per page</option>)}
            </select>
          </div>
        </div>

        <div className="px-5 pb-5">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((k) => <div key={k} className="h-20 animate-pulse rounded bg-mist/40" />)}
            </div>
          ) : logs.length === 0 ? (
            <EmptyRow message="No audit log entries match the current filters." />
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto border border-line">
                <table className="w-full min-w-[900px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-line bg-mist/60">
                      <th className="ui-label px-5 py-3 font-medium">Time</th>
                      <th className="ui-label px-5 py-3 font-medium">Actor</th>
                      <th className="ui-label px-5 py-3 font-medium">Action</th>
                      <th className="ui-label px-5 py-3 font-medium">Entity</th>
                      <th className="ui-label px-5 py-3 font-medium">Target</th>
                      <th className="ui-label px-5 py-3 font-medium">Changes</th>
                      <th className="ui-label px-5 py-3 font-medium">IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log._id} className="border-b border-line/50 hover:bg-mist/40 last:border-0 transition-colors">
                        <td className="px-5 py-4 text-[11px] font-mono text-muted">
                          {formatDate(log.createdAt)} <span className="ml-1 text-[10px] text-paper/40">{new Date(log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                        </td>
                        <td className="px-5 py-4 text-[12px]">
                          <div className="font-medium">{actorName(log.actor)}</div>
                          <div className={`text-[11px] ${actorKindColor(log.actor.kind)}`}>{log.actor.email} <span className="text-paper/40">({log.actor.role || '—'})</span></div>
                        </td>
                        <td className="px-5 py-4 text-[12px] font-medium text-ink">{log.action}</td>
                        <td className="px-5 py-4 text-[12px] text-muted">{log.entity}</td>
                        <td className="px-5 py-4 text-[12px] truncate max-w-[200px]">{log.entityLabel || log.entityId || '—'}</td>
                        <td className="px-5 py-4">{changesPreview(log.changes)}</td>
                        <td className="px-5 py-4 text-[11px] text-muted font-mono">{log.ip || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-line pt-4">
                <p className="text-[11px] text-muted">
                  Showing {logs.length} of {pagination.total} entries (page {pagination.page} of {pagination.pages})
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={page <= 1 || loading}
                    onClick={() => { setPage(page - 1); void load(); }}
                  >
                    <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Prev
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={page >= pagination.pages || loading}
                    onClick={() => { setPage(page + 1); void load(); }}
                  >
                    Next <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Panel>

      <div className="mt-8 px-5 py-4 border border-line bg-mist/40 text-[11px] uppercase tracking-[0.14em] text-muted">
        <Clock className="mr-1.5 h-4 w-4" aria-hidden /> Entries are written server-side on every admin mutation and cannot be altered from the UI. Sensitive values (passwords, keys, tokens) are masked.
      </div>
    </>
  );
}
