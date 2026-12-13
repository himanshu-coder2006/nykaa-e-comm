import type { LabelHTMLAttributes } from 'react';
import { cx } from '@/lib/format';

export type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className, ...rest }: LabelProps) {
  return <label className={cx('ui-label', className)} {...rest} />;
}
