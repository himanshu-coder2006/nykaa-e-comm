import { inr } from '@/lib/format';
import { cx } from '@/lib/format';

export function Price({
  price,
  mrp,
  className,
  size = 'md',
}: {
  price: number;
  mrp?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const showSale = mrp !== undefined && mrp > price;
  const sizes = {
    sm: 'text-[13px]',
    md: 'text-[15px]',
    lg: 'text-[22px]',
  } as const;

  return (
    <div className={cx('flex items-baseline gap-2', className)}>
      <span className={cx('font-semibold', sizes[size])}>{inr(price)}</span>
      {showSale && (
        <>
          <span className={cx('text-muted line-through', size === 'lg' ? 'text-[15px]' : 'text-[12px]')}>
            {inr(mrp as number)}
          </span>
          <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-paper">
            {Math.round(((mrp as number) - price) / (mrp as number) * 100)}% off
          </span>
        </>
      )}
    </div>
  );
}