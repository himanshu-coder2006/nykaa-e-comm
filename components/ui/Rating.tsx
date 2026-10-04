import { Star } from 'lucide-react';
import { cx } from '@/lib/format';

export function Rating({
  value,
  reviews,
  className,
  showCount = true,
}: {
  value: number;
  reviews?: number;
  className?: string;
  showCount?: boolean;
}) {
  return (
    <div className={cx('flex items-center gap-1.5', className)}>
      <Star className="h-3.5 w-3.5 fill-ink text-ink" aria-hidden />
      <span className="text-[12px] font-medium">{value.toFixed(1)}</span>
      {showCount && reviews !== undefined && (
        <span className="text-[11px] text-muted">({reviews.toLocaleString('en-IN')})</span>
      )}
      <span className="sr-only">
        Rated {value} out of 5{reviews !== undefined ? ` from ${reviews} reviews` : ''}
      </span>
    </div>
  );
}