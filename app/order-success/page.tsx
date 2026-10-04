'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/Skeleton';
import { OrderSuccess } from '@/components/order/OrderSuccess';
import { useAuthStore } from '@/store/useAuth';

export default function OrderSuccessPage() {
  const router = useRouter();
  const lastOrder = useAuthStore((state) => state.lastOrder);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (checked) return;
    if (!lastOrder) router.replace('/account');
    else setChecked(true);
  }, [checked, lastOrder, router]);

  if (!lastOrder) {
    return (
      <section className="shell py-24">
        <Skeleton className="mx-auto h-[420px] w-full max-w-[720px]" />
      </section>
    );
  }

  return <OrderSuccess order={lastOrder} />;
}