'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { cx, inr } from '@/lib/format';
import { useCartStore } from '@/store/useCart';
import { toast } from '@/store/useToast';
import type { CartLine } from '@/types';

export function CartLineItem({ line }: { line: CartLine }) {
  const updateQty = useCartStore((state) => state.updateQty);
  const remove = useCartStore((state) => state.remove);

  return (
    <li className="flex gap-4 border-b border-line py-5 first:pt-0">
      <Link
        href={`/p/${line.slug}`}
        className="relative h-[132px] w-[104px] shrink-0 overflow-hidden rounded-card bg-mist"
      >
        <Image src={line.image} alt={line.name} fill sizes="104px" className="object-cover" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted">{line.brand}</p>
            <h3 className="mt-1 truncate text-[13px] font-semibold">
              <Link href={`/p/${line.slug}`} className="transition-opacity hover:opacity-60">
                {line.name}
              </Link>
            </h3>
            <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted">
              {line.color} · Size {line.size}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              remove(line.slug, line.size, line.color);
              toast(`${line.name} removed from bag`);
            }}
            aria-label={`Remove ${line.name} from bag`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-btn border border-line transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          <QuantityStepper
            value={line.qty}
            onChange={(qty) => updateQty(line.slug, line.size, line.color, qty)}
            label="Quantity"
          />
          <div className="text-right">
            <p className="text-[14px] font-semibold">{inr(line.price * line.qty)}</p>
            {line.mrp > line.price && (
              <p className={cx('text-[11px] text-muted line-through')}>
                {inr(line.mrp * line.qty)}
              </p>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}