import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cx } from '@/lib/format';

type Variant = 'primary' | 'secondary' | 'ghost' | 'inverse';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-paper border border-ink hover:bg-paper hover:text-ink',
  secondary: 'bg-paper text-ink border border-ink hover:bg-ink hover:text-paper',
  ghost: 'bg-transparent text-ink border border-line hover:border-ink hover:bg-mist',
  inverse: 'bg-paper text-ink border border-paper hover:bg-transparent hover:text-paper',
};

const SIZES: Record<Size, string> = {
  sm: 'px-5 py-2.5 text-[13px]',
  md: 'px-7 py-3.5 text-[13px]',
  lg: 'px-9 py-4 text-[14px]',
};

interface BaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  fullWidth?: boolean;
}

const classes = ({ variant = 'primary', size = 'sm', className, fullWidth }: BaseProps) =>
  cx(
    'inline-flex items-center justify-center gap-2 rounded-btn font-medium uppercase tracking-[0.12em]',
    'transition-colors duration-200 ease-snap disabled:cursor-not-allowed disabled:opacity-40',
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className
  );

export function Button({
  variant,
  size,
  className,
  children,
  fullWidth,
  ...rest
}: BaseProps & ComponentProps<'button'>) {
  return (
    <button className={classes({ variant, size, className, fullWidth, children })} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant,
  size,
  className,
  children,
  fullWidth,
  ...rest
}: BaseProps & { href: string } & Omit<ComponentProps<typeof Link>, 'href' | 'className'>) {
  return (
    <Link href={href} className={classes({ variant, size, className, fullWidth, children })} {...rest}>
      {children}
    </Link>
  );
}