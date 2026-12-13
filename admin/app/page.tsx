'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/store/useAdminAuth';

export default function HomePage() {
  const router = useRouter();
  const { admin, checked, check } = useAdminAuth();

  useEffect(() => {
    if (!checked) {
      void check();
      return;
    }
    if (admin) {
      router.replace('/dashboard');
    } else {
      router.replace('/login');
    }
  }, [checked, admin, check, router]);

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-6 text-ink">
      <div className="flex flex-col items-center text-center" role="status" aria-live="polite">
        <span className="font-display text-[52px] uppercase leading-none tracking-tight">Reflect</span>
        <span className="ui-label mt-4">Checking your admin session</span>
        <span className="mt-6 h-px w-20 animate-pulse bg-ink" aria-hidden="true" />
      </div>
    </main>
  );
}
