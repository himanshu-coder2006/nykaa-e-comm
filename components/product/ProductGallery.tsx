'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { cx } from '@/lib/format';
import type { Product } from '@/types';

export function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className="grid gap-4 md:grid-cols-[84px_1fr] md:gap-5">
      {/* thumbnails */}
      <div className="order-2 flex gap-3 md:order-1 md:flex-col">
        {product.images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`View image ${index + 1} of ${product.images.length}`}
            aria-current={index === active}
            className={cx(
              'relative h-20 w-20 shrink-0 overflow-hidden rounded-tab bg-mist transition-colors',
              index === active ? 'border border-ink' : 'border border-transparent hover:border-line'
            )}
          >
            <Image src={image} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>

      {/* main image */}
      <div className="order-1 md:order-2">
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Reset zoom' : 'Zoom image'}
          className={cx(
            'group relative block aspect-[4/5] w-full overflow-hidden rounded-card bg-mist',
            zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
          )}
        >
          <Image
            src={product.images[active]}
            alt={`${product.name} by ${product.brand} — view ${active + 1}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 46vw"
            className={cx(
              'object-cover transition-transform duration-500 ease-snap',
              zoomed ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-105'
            )}
          />
          <span className="absolute bottom-4 right-4 grid h-9 w-9 place-items-center rounded-full bg-paper/90 text-ink">
            <ZoomIn className="h-4 w-4" aria-hidden />
          </span>
        </button>
      </div>
    </div>
  );
}