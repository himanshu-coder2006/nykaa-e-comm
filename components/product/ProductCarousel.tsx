'use client';

import { useRef } from 'react';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/Button';
import type { Product } from '@/types';

/** Horizontal snap-scroll rail used for "You may also like" and similar strips. */
export function ProductCarousel({ products }: { products: Product[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const node = trackRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * (node.clientWidth * 0.8), behavior: 'smooth' });
  };

  if (products.length === 0) {
    return <p className="ui-meta">Nothing to suggest here yet.</p>;
  }

  return (
    <div>
      <div className="mb-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={() => scrollBy(-1)} aria-label="Previous products">
          Prev
        </Button>
        <Button variant="ghost" onClick={() => scrollBy(1)} aria-label="Next products">
          Next
        </Button>
      </div>
      <div
        ref={trackRef}
        className="hide-scrollbar -mx-[var(--shell-pad)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--shell-pad)] pb-2 md:gap-5"
      >
        {products.map((product) => (
          <ProductCard
            key={product.slug}
            product={product}
            className="w-[72vw] shrink-0 snap-start xs:w-[52vw] md:w-[32vw] lg:w-[23vw]"
            sizes="(max-width: 768px) 70vw, (max-width: 1280px) 32vw, 23vw"
          />
        ))}
      </div>
    </div>
  );
}