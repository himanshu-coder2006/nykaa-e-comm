import { ALL_SUBCATEGORIES, getSubCategoryByPlp } from '@/data/categories';
import { getProductsByPlp } from '@/lib/catalog';
import type { Product } from '@/types';

/** Sibling subcategories used as "you may also like" recommendations on a PLP. */
export function getRelatedPlp(plp: string, limit = 4): Product[] {
  const current = getSubCategoryByPlp(plp);
  if (!current) return [];

  const siblings = current.parentTitle === 'Home & Living'
    ? ALL_SUBCATEGORIES.filter((e) => e.parentKey === 'home-living')
    : ALL_SUBCATEGORIES.filter((e) => e.parentKey === current.parentKey && e.sub.plp !== plp);

  const picked: Product[] = [];
  for (const sibling of siblings) {
    if (picked.length >= limit) break;
    picked.push(...getProductsByPlp(sibling.sub.plp).slice(0, 2));
  }
  return picked.slice(0, limit);
}

/** Products pulled from the same brand, used on category landing pages. */
export function getTopBrandsForPlp(plp: string, limit = 6): string[] {
  const counts = new Map<string, number>();
  for (const product of getProductsByPlp(plp)) {
    counts.set(product.brand, (counts.get(product.brand) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([brand]) => brand);
}