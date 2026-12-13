'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff } from '@/lib/icons';
import { useAuthStore } from '@/store/useAuth';
import { toast } from '@/store/useToast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

interface LoginFormData {
  emailOrPhone: string;
  password: string;
  remember: boolean;
}

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>();

  const { login } = useAuthStore();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data: LoginFormData) => {
    const identifier = data.emailOrPhone.trim();
    try {
      await login(identifier, data.password);
      toast('Logged in successfully');
      const requestedPath = new URLSearchParams(window.location.search).get('next');
      const returnPath = requestedPath?.startsWith('/') && !requestedPath.startsWith('//') && !requestedPath.includes('\\')
        ? requestedPath
        : '/account';
      router.replace(returnPath);
    } catch (e: any) {
      toast(e?.message || 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-[440px]">
          <Link
            href="/"
            aria-label="REFLECT — home"
            className="block text-center font-display text-[64px] uppercase leading-none tracking-[-0.01em] transition-opacity hover:opacity-60"
          >
            REFLECT
          </Link>

          <div className="mt-10 border border-line bg-paper p-8 shadow-[0_18px_60px_rgba(17,17,17,0.06)]">
            <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.02em]">
              Welcome back
            </h1>
            <p className="mt-2 text-[13px] text-muted">Sign in to your Reflect account</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <div>
                <Label htmlFor="emailOrPhone">Email address</Label>
                <Input
                  id="emailOrPhone"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="username"
                  className="mt-2"
                  {...register('emailOrPhone', { required: 'Email address is required' })}
                />
                {errors.emailOrPhone && (
                  <p className="mt-1.5 text-[12px] text-ink">{errors.emailOrPhone.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative mt-2">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="pr-11"
                    {...register('password', { required: 'Password is required' })}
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
                {errors.password && (
                  <p className="mt-1.5 text-[12px] text-ink">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label htmlFor="remember" className="flex items-center gap-2 text-[12px] text-muted">
                  <input
                    type="checkbox"
                    id="remember"
                    className="h-4 w-4 accent-ink"
                    {...register('remember')}
                  />
                  Remember me
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[12px] text-muted underline transition-colors hover:text-ink"
                >
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" disabled={isSubmitting} fullWidth>
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>
          </div>

          <p className="mt-8 text-center text-[12px] text-muted">
            New to REFLECT?{' '}
            <Link href="/signup" className="text-ink underline hover:text-muted">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <footer className="border-t border-line py-6 text-center text-[11px] uppercase tracking-[0.12em] text-muted">
        © 2026 Reflect Fashion
      </footer>
    </div>
  );
}
