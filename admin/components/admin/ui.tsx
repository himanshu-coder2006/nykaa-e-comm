'use client';

import type { ReactNode } from 'react';
import { inr } from '@/lib/format';

export const ORDER_STATUSES = [
  'placed',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
  'refunded',
] as const;

export const formatDate = (value?: string): string => {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
};

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="ui-label text-[#d3ae70]">{eyebrow}</p>
        <h1 className="mt-2 text-[30px] font-semibold leading-tight tracking-[-0.03em] md:text-[36px]">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-3xl text-[13px] leading-6 text-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-3">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="group rounded-xl border border-line bg-paper p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d3ae70]/35 hover:shadow-lg md:p-6">
      <div className="flex items-start justify-between gap-4">
        <p className="ui-label">{label}</p>
        {icon && (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line bg-mist text-muted transition-colors group-hover:border-[#d3ae70]/40 group-hover:text-[#e2c58f]">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-6 text-[32px] font-semibold leading-none tracking-tight tabular-nums md:text-[36px]">{value}</p>
      {hint && <p className="mt-3 text-[11px] text-muted">{hint}</p>}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const solid = ['delivered', 'paid', 'active', 'completed'].includes(status.toLowerCase());
  const muted = ['cancelled', 'refunded', 'returned', 'inactive', 'failed'].includes(status.toLowerCase());
  return (
    <span
      className={[
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]',
        solid
          ? 'border-[#d3ae70]/35 bg-[#d3ae70]/10 text-[#e2c58f]'
          : muted
            ? 'border-line bg-mist text-muted'
            : 'border-line bg-paper text-ink',
      ].join(' ')}
    >
      {status}
    </span>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-paper shadow-sm">
      <div className="flex min-h-[58px] items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] md:text-[16px]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyRow({ message }: { message: string }) {
  return (
    <div className="px-5 py-12 text-center text-[13px] text-muted">
      {message}
    </div>
  );
}

export { inr };
