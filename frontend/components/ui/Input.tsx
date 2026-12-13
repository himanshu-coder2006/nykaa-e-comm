import { forwardRef, type InputHTMLAttributes } from 'react';
import { cx } from '@/lib/format';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

/** Text input styled to match the rest of the design system (h-11, rounded-btn). */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...rest },
  ref
) {
  return (
    <input
      ref={ref}
      className={cx(
        'h-11 w-full rounded-btn border border-line bg-paper px-4 text-[13px] text-ink',
        'outline-none transition-colors placeholder:text-muted focus:border-ink',
        className
      )}
      {...rest}
    />
  );
});
