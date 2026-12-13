'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/Skeleton';
import { OrderSuccess } from '@/components/order/OrderSuccess';
import { useAuthStore } from '@/store/useAuth';
import { orderService } from '@/lib/services';

const POLL_INTERVAL_MS = 5000;

export default function OrderSuccessPage() {
  const router = useRouter();
  const lastOrder = useAuthStore((state) => state.lastOrder);
  const setLastOrder = useAuthStore((state) => state.setLastOrder);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (checked) return;
    if (!lastOrder) router.replace('/account');
    else setChecked(true);
  }, [checked, lastOrder, router]);

  // Poll for order status updates (e.g. admin changes status, payment confirmed)
  useEffect(() => {
    if (!lastOrder) return;
    const orderId = (lastOrder as any)._id || lastOrder.id;
    if (!orderId) return;
    const timer = setInterval(async () => {
      try {
        const res: any = await orderService.get(orderId);
        const updated = res.data;
        if (updated && updated.status !== lastOrder.status) {
          setLastOrder(updated);
        }
      } catch (e) {
        // ignore poll errors
      }
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [lastOrder, setLastOrder]);

  if (!lastOrder) {
    return (
      <section className="shell py-24">
        <Skeleton className="mx-auto h-[420px] w-full max-w-[720px]" />
      </section>
    );
  }

  return <OrderSuccess order={lastOrder} />;
}
