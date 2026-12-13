import { forwardRef } from 'react';
import { cx } from '@/lib/format';

/** A Form Field = Label + Input wrapper, styled to match the design system. */
export type FieldProps = {
  label: string;
  children: React.ReactNode;
  className?: string;
  type?: string;
};

export const Field = forwardRef<HTMLDivElement, FieldProps>(
  function Field({ label, children, className, type = 'text' }, ref) {
    return (
      <div ref={ref} className={cx('space-y-2', className)}>

        {/* Label */}
        <label className="text-sm font-medium text-ink capitalize" htmlFor="field-input">
          {label}
        </label>

        {/* Input container */}
        <div
          className="relative"
          id={`field-input-${Math.random().toString(36).slice(2)}`}
        >
          <input
            type={type}
            className="h-11 w-full rounded-btn border border-line bg-paper px-4 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-ink focus:ring-2 focus:ring-[#1B1750]"
            defaultValue=""
          />
        </div>
      </div>
    );
  }
);