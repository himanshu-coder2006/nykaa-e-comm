import { PRODUCTS } from '@/lib/catalog';
import type { Product } from '@/types';

const norm = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

interface SearchIndexEntry {
  product: Product;
  name: string;
  brand: string;
  tags: string;
}

const INDEX: SearchIndexEntry[] = PRODUCTS.map((product) => ({
  product,
  name: norm(product.name),
  brand: norm(product.brand),
  tags: norm(product.tags.join(' ')),
}));

/** Cheap subsequence scorer — higher is a better match. */
function fuzzyScore(haystack: string, needle: string): number {
  if (!needle) return 0;
  if (haystack === needle) return 120;
  if (haystack.startsWith(needle)) return 90;
  const idx = haystack.indexOf(needle);
  if (idx !== -1) return 70 - idx;

  let h = 0;
  let score = 0;
  let streak = 0;
  for (const char of needle) {
    const found = haystack.indexOf(char, h);
    if (found === -1) return 0;
    streak = found === h ? streak + 1 : 0;
    score += 6 - Math.min(found - h, 5) + streak * 3;
    h = found + 1;
  }
  return score;
}

export interface SearchHit {
  product: Product;
  score: number;
}

export function searchProducts(rawQuery: string, limit = 24): SearchHit[] {
  const query = norm(rawQuery);
  if (query.length < 2) return [];

  const terms = query.split(' ').filter(Boolean);

  return INDEX.map(({ product, name, brand, tags }) => {
    let score = 0;
    for (const term of terms) {
      const s =
        Math.max(
          fuzzyScore(name, term) * 3,
          fuzzyScore(brand, term) * 2.4,
          fuzzyScore(tags, term) * 1.2
        );
      score += s;
    }
    return { product, score };
  })
    .filter((hit) => hit.score > 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export const SUGGESTED_SEARCHES = [
  'Black hoodie',
  'Wedding sherwani',
  'Oversized blazer',
  'Sneakers',
  'Lehenga',
  'Saree',
  'Tote bag',
  'Gold hoops',
  'Bedding set',
  'Noise cancelling headphones',
  'Anarkali kurta',
  'Cargo trousers',
];

/** Highlight-safe suggestion list for the overlay / search page. */
export const TRENDING_SEARCHES = SUGGESTED_SEARCHES.slice(0, 8);