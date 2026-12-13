'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, ShieldCheck } from '@/lib/icons';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { useAdminAuth } from '@/store/useAdminAuth';

function AdminLoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get('next') || '/';
  const { admin, checked, check, login, verify2fa, loading, pending2fa } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!checked) void check();
  }, [checked, check]);

  useEffect(() => {
    if (checked && admin) router.replace(next);
  }, [checked, admin, next, router]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      const result = await login(email.trim().toLowerCase(), password);
      if (result === 'ok') router.replace(next);
    } catch (e: any) {
      setError(e?.message || 'Unable to sign in');
    }
  };

  const submitCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await verify2fa(pending2fa?.email || email.trim().toLowerCase(), code.trim());
      router.replace(next);
    } catch (e: any) {
      setError(e?.message || 'Invalid authentication code');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <div className="flex flex-1 items-center justify-center px-4 py-14">
        <div className="w-full max-w-[440px]">
          <Link
            href="/"
            aria-label="REFLECT — admin"
            className="block text-center font-display text-[64px] uppercase leading-none tracking-[-0.01em] transition-opacity hover:opacity-60"
          >
            REFLECT
          </Link>
          <p className="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-muted">
            Admin console
          </p>

          <div className="mt-10 border border-line bg-paper p-7 shadow-[0_18px_60px_rgba(17,17,17,0.06)] md:p-9">
            <span className="inline-flex items-center gap-2 border border-ink px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Staff access
            </span>
            <h1 className="mt-5 text-[34px] font-semibold leading-none tracking-[-0.02em]">
              Welcome back
            </h1>
            <p className="mt-2 text-[13px] text-muted">Sign in to your Reflect admin account</p>

            {error && (
              <p role="alert" className="mt-6 border-l-2 border-ink bg-mist px-4 py-3 text-[12px]">
                {error}
              </p>
            )}

            {pending2fa ? (
              <form onSubmit={submitCode} className="mt-8 space-y-5">
                <div>
                  <Label htmlFor="code">Authentication code</Label>
                  <Input
                    id="code"
                    name="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="6-digit code or backup code"
                    className="mt-2"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" fullWidth disabled={loading}>
                  {loading ? 'Verifying…' : 'Verify and sign in'}
                </Button>
                <button
                  type="button"
                  onClick={() => useAdminAuth.setState({ pending2fa: null })}
                  className="w-full text-center text-[11px] uppercase tracking-[0.14em] text-muted underline hover:text-ink"
                >
                  Use a different account
                </button>
              </form>
            ) : (
              <form onSubmit={submit} className="mt-8 space-y-5">
                <div>
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@reflect.com"
                    autoComplete="username"
                    className="mt-2"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative mt-2">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="pr-11"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" fullWidth disabled={loading}>
                  {loading ? 'Signing in…' : 'Sign in'}
                </Button>
              </form>
            )}
          </div>

          <p className="mt-6 text-center text-[11px] text-muted">
            Demo admin: <span className="text-ink">admin@nykaa.com</span> /{' '}
            <span className="text-ink">Admin@12345</span>
          </p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="http://localhost:3000" variant="ghost" size="sm">
              Back to store
            </ButtonLink>
          </div>
        </div>
      </div>

      <footer className="border-t border-line py-6 text-center text-[11px] uppercase tracking-[0.12em] text-muted">
        © 2026 Reflect Fashion
      </footer>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-paper">
          <span className="font-display text-[48px] uppercase">Reflect</span>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
