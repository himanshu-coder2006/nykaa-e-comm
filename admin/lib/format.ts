export const INR = (value: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);

/** ₹1,299 / ₹1,29,900 */
export const inr = (value: number): string =>
  `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value)}`;

export const discountOf = (price: number, mrp: number): number =>
  mrp <= price ? 0 : Math.round(((mrp - price) / mrp) * 100);

export const cx = (...parts: Array<string | false | null | undefined>): string =>
  parts.filter(Boolean).join(' ');

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);
