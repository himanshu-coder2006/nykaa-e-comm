'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuth';
import { toast } from '@/store/useToast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Eye, EyeOff } from '@/lib/icons';

interface SignupFormData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

export default function SignupPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SignupFormData>();

  const router = useRouter();
  const { register: authRegister } = useAuthStore();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  const onSubmit = async (data: SignupFormData) => {
    // Manual password match validation
    if (data.password !== data.confirmPassword) {
      return toast('Passwords do not match');
    }

    try {
      await authRegister({
        name: data.fullName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        confirmPassword: data.confirmPassword,
        terms: data.terms,
      });
      toast('Registration successful!');
      setSuccess(true);
      reset();
    } catch (e: any) {
      toast(e?.message || 'Registration failed');
    }
  };

  if (success) {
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
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-ink mb-2">Account Created!</h3>
          <p className="text-muted mb-6">
            Your account has been successfully created. You are now signed in.
          </p>
          <div className="flex flex-col gap-3">
            <Button onClick={() => router.push('/account')} fullWidth>
              Go to My Account
            </Button>
            <Button variant="ghost" onClick={() => router.push('/')} fullWidth>
              Continue shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <div className="p-8">
          <h2 className="text-2xl font-bold text-ink mb-6">Create Account</h2>

          {/* Signup Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                {...register('fullName', {
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                })}
              />
              {errors.fullName && (
                <p className="text-sm text-danger">{errors.fullName.message}</p>
              )}
            </div>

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
              {errors.email && <p className="text-sm text-danger">{errors.email.message}</p>}
            </div>

            <div>
              <Label htmlFor="phone">Mobile Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                autoComplete="tel"
                {...register('phone', {
                  required: 'Mobile number is required',
                  pattern: {
                    value: /^[\+]?[0-9]{10}$/,
                    message: 'Valid 10-digit mobile number required',
                  },
                })}
              />
              {errors.phone && <p className="text-sm text-danger">{errors.phone.message}</p>}
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="new-password"
                  className="pr-11"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-danger">{errors.password.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  className="pr-11"
                  {...register('confirmPassword', {
                    required: 'Confirm password is required',
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-danger">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                className="mt-1 h-4 w-4 accent-ink"
                {...register('terms', { required: 'Terms and conditions must be accepted' })}
              />
              <Label htmlFor="terms" className="font-normal normal-case text-[13px] leading-relaxed text-muted">
                I agree to the{' '}
                <a href="/terms" className="text-ink underline">
                  Terms &amp; Conditions
                </a>{' '}
                and{' '}
                <a href="/privacy" className="text-ink underline">
                  Privacy Policy
                </a>
              </Label>
            </div>
            {errors.terms && (
              <p className="text-sm text-danger">You must agree to the Terms and Conditions</p>
            )}

            <Button type="submit" disabled={isSubmitting} fullWidth>
              {isSubmitting ? 'Creating your account...' : 'Create Account'}
            </Button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <span className="w-px h-6 bg-line"></span>
            <span className="text-sm text-muted">Or continue with</span>
            <span className="w-px h-6 bg-line"></span>
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="flex items-center justify-center rounded-full border border-line px-4 py-2 hover:bg-mist transition-colors"
              aria-label="Google"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M22.54 5.41a1.96 1.96 0 0 0-.1-1.41 1.96 1.96 0 0 0-1.41-.1H12.078a.997.997 0 0 0-.71.293l-5.25 3.3a1.96 1.96 0 0 0 0 2.94l8.5 6.32a.997.997 0 0 0 .605.206 1.96 1.96 0 0 0 .398-1.24zM7.31 9.07a1.96 1.96 0 0 1 0-2.77 1.96 1.96 0 0 1 2.77 0 1.96 1.96 0 0 1-.595 1.356l-3.18 2.056A5.98 5.98 0 0 1 5.09 9.07a1.96 1.96 0 0 1-.695-1.468l3.87-2.51a1.96 1.96 0 0 1 1.533 1.105l-5.48 3.542a1.96 1.96 0 0 1-1.165-.55zM7.31 15.89a1.96 1.96 0 0 1 0-2.77 1.96 1.96 0 0 1 2.77 0 1.96 1.96 0 0 1-.595 1.356l-3.18 2.056A5.98 5.98 0 0 1 5.09 15.89a1.96 1.96 0 0 1-.695-1.468l3.87-2.51a1.96 1.96 0 0 1 1.533 1.105l-5.48 3.542a1.96 1.96 0 0 1-1.165-.55z" />
              </svg>
            </button>
            <button
              type="button"
              className="flex items-center justify-center rounded-full border border-line px-4 py-2 hover:bg-mist transition-colors"
              aria-label="Apple"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden
              >
                <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
              </svg>
            </button>
          </div>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <span className="w-px h-6 bg-line"></span>
            <span className="text-sm text-muted">or sign in</span>
            <span className="w-px h-6 bg-line"></span>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <p className="text-sm text-muted">
              Already have an account?{' '}
              <a
                href="/login"
                className="text-ink underline hover:text-muted transition-colors"
              >
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
