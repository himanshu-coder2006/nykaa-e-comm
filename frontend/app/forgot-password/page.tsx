'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authService } from '@/lib/services';
import { toast } from '@/store/useToast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

interface ForgotFormData {
  email: string;
}

export default function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ForgotFormData>();

  const [sent, setSent] = useState(false);

  const onSubmit = async (data: ForgotFormData) => {
    try {
      await authService.forgotPassword(data.email);
      setSent(true);
      reset();
    } catch (e: any) {
      toast(e?.message || 'Something went wrong');
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-ink mx-auto mb-4 flex items-center justify-center">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-paper"
            >
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-ink mb-2">Check your email</h3>
          <p className="text-muted mb-6">
            If an account exists for that address, we&apos;ve sent a password reset link.
            The link expires in 1 hour.
          </p>
          <Button onClick={() => (window.location.href = '/login')} fullWidth>
            Back to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <div className="p-8">
          <h2 className="text-2xl font-bold text-ink mb-2">Forgot Password?</h2>
          <p className="text-sm text-muted mb-6">
            Enter your registered email address and we&apos;ll send you a reset link.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="enter@email.com"
                autoComplete="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Valid email required',
                  },
                })}
              />
              {errors.email && (
                <p className="text-sm text-danger">{errors.email.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting} fullWidth>
              {isSubmitting ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/login"
              className="text-sm text-muted hover:text-ink underline transition-colors"
            >
              Back to Sign In
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
