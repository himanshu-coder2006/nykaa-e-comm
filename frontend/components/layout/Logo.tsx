import Link from 'next/link';
import { cx } from '@/lib/format';

export function Logo({
  className,
  size = 'md',
}: {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizes = {
    sm: 'text-[20px]',
    md: 'text-[28px]',
    lg: 'text-[42px]',
  } as const;

  return (
    <Link
      href="/"
      aria-label="REFLECT — home"
      className={cx(
        'font-display uppercase leading-none tracking-[-0.01em] transition-opacity hover:opacity-60',
        sizes[size],
        className
      )}
    >
      Reflect
    </Link>
  );
}