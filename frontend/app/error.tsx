'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Next.js error boundary:', error);
  }, [error]);

  return (
    <section className="shell py-24 text-center">
      <h1 className="font-display text-[clamp(40px,8vw,80px)] uppercase leading-[0.85]">
        Something went wrong
      </h1>
      <p className="mt-6 ui-meta max-w-[460px] mx-auto">
        We encountered an unexpected error. Please try again or go back to the homepage.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <button
          onClick={() => reset()}
          className="rounded-btn border border-ink bg-ink px-6 py-3 text-[12px] font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:bg-transparent hover:text-ink"
        >
          Try again
        </button>
        <ButtonLink href="/" variant="secondary" size="lg">
          Back to home
        </ButtonLink>
      </div>
    </section>
  );
}
