import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cx } from '@/lib/format';

type Variant = 'primary' | 'secondary' | 'ghost' | 'inverse';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  primary: 'border border-[#d3ae70] bg-[#d3ae70] text-[#111318] hover:border-[#e2c58f] hover:bg-[#e2c58f]',
  secondary: 'bg-paper text-ink border border-ink hover:bg-ink hover:text-paper',
  ghost: 'bg-transparent text-ink border border-line hover:border-ink hover:bg-mist',
  inverse: 'bg-paper text-ink border border-paper hover:bg-transparent hover:text-paper',
};

const SIZES: Record<Size, string> = {
  sm: 'px-4 py-2.5 text-[12px]',
  md: 'px-6 py-3 text-[13px]',
  lg: 'px-8 py-3.5 text-[14px]',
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
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold',
    'transition-colors duration-200 ease-snap disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d3ae70] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#17191f]',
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
