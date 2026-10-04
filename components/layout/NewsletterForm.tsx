'use client';

import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

/** Boxy black-on-white newsletter field used in the footer. */
export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError('Enter a valid email address');
      return;
    }
    setError(null);
    setDone(true);
    setEmail('');
  };

  if (done) {
    return (
      <div className="flex items-center gap-3 rounded-btn border border-paper/25 px-5 py-4">
        <Check className="h-4 w-4" aria-hidden />
        <p className="text-[13px]">You are on the list. Watch your inbox.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-3 md:flex-row">
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter your email"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'newsletter-error' : undefined}
          className="h-12 w-full rounded-btn border border-paper/30 bg-transparent px-4 text-[13px] text-paper placeholder:text-paper/40 focus:border-paper focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-btn bg-paper px-6 text-[13px] font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:bg-transparent hover:text-paper"
        >
          Subscribe
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
      {error && (
        <p id="newsletter-error" role="alert" className="mt-3 text-[12px] text-paper/70">
          {error}
        </p>
      )}
    </form>
  );
}