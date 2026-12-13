import type { LabelHTMLAttributes } from 'react';
import { cx } from '@/lib/format';

export type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

/** Field label using the shared `.ui-label` utility class. */
export function Label({ className, ...rest }: LabelProps) {
  return <label className={cx('ui-label', className)} {...rest} />;
}
