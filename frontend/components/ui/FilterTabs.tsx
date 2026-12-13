'use client';

import { cx } from '@/lib/format';

export interface FilterTabItem {
  key: string;
  label: string;
}

/** Row of small boxy outlined buttons; the active one is filled black. */
export function FilterTabs({
  items,
  active,
  onChange,
  className,
  ariaLabel = 'Filter products',
}: {
  items: FilterTabItem[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div
      className={cx('hide-scrollbar -mx-[var(--shell-pad)] flex gap-2 overflow-x-auto px-[var(--shell-pad)] py-1', className)}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const isActive = item.key === active;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.key)}
            className={cx(
              'shrink-0 whitespace-nowrap rounded-tab border px-5 py-2.5 text-[13px] font-medium uppercase tracking-[0.1em]',
              'transition-colors duration-200 ease-snap',
              isActive
                ? 'border-ink bg-ink text-paper'
                : 'border-line bg-paper text-ink hover:border-ink hover:bg-mist'
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}