import { forwardRef, type InputHTMLAttributes } from 'react';
import { cx } from '@/lib/format';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...rest },
  ref
) {
  return (
    <input
      ref={ref}
      className={cx(
        'h-11 w-full rounded-lg border border-line bg-paper px-3.5 text-[13px] text-ink',
        'outline-none transition-colors placeholder:text-muted focus:border-[#d3ae70] focus:ring-2 focus:ring-[#d3ae70]/15',
        className
      )}
      {...rest}
    />
  );
});
