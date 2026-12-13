import { cx } from '@/lib/format';
import { ProductCard } from '@/components/product/ProductCard';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Product } from '@/types';

interface ProductGridProps {
  products: Product[];
  columns?: 2 | 3 | 4;
  loading?: boolean;
  priorityCount?: number;
  className?: string;
  emptyLabel?: string;
}

const COLUMN_CLASSES = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
} as const;

export function ProductGrid({
  products,
  columns = 3,
  loading = false,
  priorityCount = 4,
  className,
  emptyLabel = 'No products match these filters.',
}: ProductGridProps) {
  if (loading) {
    return (
      <div className={cx('grid gap-x-4 gap-y-8 md:gap-x-5 md:gap-y-10', COLUMN_CLASSES[columns], className)}>
        {Array.from({ length: columns === 4 ? 8 : 6 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className="aspect-[4/5] w-full" />
            <div className="flex items-center justify-between gap-3">
              <div className="skeleton h-3 w-2/3 rounded-full" />
              <div className="skeleton h-3 w-1/4 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-card bg-mist px-6 py-20 text-center">
        <p className="font-display text-sub uppercase">{emptyLabel}</p>
        <p className="ui-meta mx-auto mt-4 max-w-[380px]">
          Try removing a filter or two, or browse the full collection instead.
        </p>
      </div>
    );
  }

  return (
    <div className={cx('grid gap-x-4 gap-y-8 md:gap-x-5 md:gap-y-10', COLUMN_CLASSES[columns], className)}>
      {products.map((product, index) => (
        <ProductCard key={product.slug} product={product} priority={index < priorityCount} />
      ))}
    </div>
  );
}