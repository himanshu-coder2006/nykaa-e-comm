import { CATALOG } from '@/data/product-seeds';
import { ALL_SUBCATEGORIES, getSubCategoryByPlp } from '@/data/categories';
import { IMG, unsplash, type ImageGroup } from '@/data/images';
import type { Fit, Occasion, Product, ProductColor } from '@/types';
import { discountOf, slugify } from '@/lib/format';

/* ------------------------------------------------------------------ pools */

const COLOR_POOL: ProductColor[] = [
  { name: 'Black', hex: '#111111' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Off White', hex: '#F4F1EC' },
  { name: 'Charcoal', hex: '#3A3A3A' },
  { name: 'Stone', hex: '#C9C3B8' },
  { name: 'Navy', hex: '#1C2437' },
  { name: 'Espresso', hex: '#3B2B23' },
  { name: 'Olive', hex: '#4C5138' },
  { name: 'Sand', hex: '#D6C7B2' },
  { name: 'Grey Melange', hex: '#9A9A9A' },
  { name: 'Wine', hex: '#4A1F2A' },
  { name: 'Blush', hex: '#E4CBC6' },
  { name: 'Cobalt', hex: '#1B2A57' },
  { name: 'Ivory', hex: '#F7F2E7' },
  { name: 'Dusty Blue', hex: '#7C94A8' },
  { name: 'Rust', hex: '#8A4B2A' },
];

const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const MEN_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const KIDS_SIZES = ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'];
const SHOE_SIZES = ['UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'];
const LINGERIE_SIZES = ['32', '34', '36', '38', '40'];
const ONE_SIZE = ['Free Size'];
const BED_SIZES = ['Single', 'Queen', 'King'];

const SIZE_SETS: Record<string, string[]> = {
  'women-lingerie': LINGERIE_SIZES,
  'women-sportswear': ['XS', 'S', 'M', 'L', 'XL'],
  'women-footwear': SHOE_SIZES,
  'men-footwear': SHOE_SIZES,
  'kids-footwear': ['UK 1', 'UK 2', 'UK 3', 'UK 4', 'UK 5', 'UK 6'],
  'kids-indianwear': KIDS_SIZES,
  'kids-westernwear': KIDS_SIZES,
  'kids-sportswear': KIDS_SIZES,
  'kids-sleepwear': KIDS_SIZES,
  'kids-innerwear': ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
  'home-bedding': BED_SIZES,
};

const OCCASIONS: Record<string, Occasion[]> = {
  women: ['Casual', 'Work', 'Party', 'Festive'],
  men: ['Casual', 'Work', 'Everyday'],
  kids: ['Casual', 'Everyday', 'Festive'],
  'home-living': ['Everyday'],
  luxe: ['Formal', 'Party', 'Festive'],
  'gadgets-tech': ['Everyday', 'Work'],
};

const FITS: Record<string, Fit[]> = {
  women: ['Regular', 'Slim', 'Relaxed', 'Oversized', 'Bodycon', 'Straight'],
  men: ['Regular', 'Slim', 'Relaxed', 'Oversized', 'Straight'],
  kids: ['Regular', 'Relaxed'],
  'home-living': ['Regular'],
  luxe: ['Regular', 'Slim', 'Straight'],
  'gadgets-tech': ['Regular'],
};

const MATERIALS: Record<string, string[]> = {
  women: ['Cotton blend', 'Viscose rayon', 'Linen-cotton', 'Recycled polyester', 'Merino wool blend'],
  men: ['Combed cotton', 'Cotton twill', 'Linen blend', 'Merino wool', 'Recycled polyester'],
  kids: ['Cotton jersey', 'Organic cotton', 'Poly-cotton', 'Fleece'],
  'home-living': ['Percale cotton', 'Stoneware ceramic', 'Wool blend', 'Linen', 'Sheesham wood'],
  luxe: ['Raw silk', 'Cashmere', 'Full grain leather', 'Wool-cashmere blend', 'Chikankari cotton'],
  'gadgets-tech': ['Aluminium body', 'Anodised finish', 'Polycarbonate', 'Stainless steel'],
};

const DESCRIPTION: Record<string, (name: string, brand: string) => string> = {
  women: (name, brand) =>
    `${name} by ${brand} cuts a clean, monochrome line through the everyday wardrobe. Built with a considered shoulder, a measured hem and a hand-finished edge that survives repeat wear.`,
  men: (name, brand) =>
    `${name} by ${brand} is engineered around structure: a steady shoulder, a locked-down collar and heavyweight cloth that holds its shape after the fiftieth wash.`,
  kids: (name, brand) =>
    `${name} by ${brand} is made for real play. Reinforced seams, non-toxic dyes and soft-hand cotton that survives the washing machine and the playground.`,
  'home-living': (name, brand) =>
    `${name} from ${brand} brings texture without noise. Neutral tones, honest materials and a finish that looks better the longer it lives in the room.`,
  luxe: (name, brand) =>
    `${name} by ${brand} is hand-finished in small batches. Materials are selected for how they age, not how they photograph on day one.`,
  'gadgets-tech': (name, brand) =>
    `${name} from ${brand} passes a thirty-day stress test before it reaches this page. Matte finishes, repairable parts and no decorative lights.`,
};

const DETAIL_LINES: Record<string, string[]> = {
  women: [
    'Concealed side zip fastening',
    'YKK zip and hook bar',
    'Machine wash cold, line dry',
    'Model is 5\'9" and wears a size S',
  ],
  men: [
    'Reinforced bar-tack stitching',
    'Buttoned placket with tonal buttons',
    'Machine wash cold, tumble low',
    'Model is 6\'0" and wears a size M',
  ],
  kids: ['Nickel-free snap fastening', 'Machine wash cold', 'Tested to 50 wash cycles', 'No toxic dyes or prints'],
  'home-living': ['Carefully packed in recycled board', 'Wipe clean with a dry cloth', '2 year manufacturing warranty', 'Made in small batches'],
  luxe: ['Hand-finished at the atelier', 'Dry clean only', 'Numbered production run', 'Complimentary alterations for life'],
  'gadgets-tech': ['2 year manufacturer warranty', 'USB-C fast charging', 'User-replaceable battery', 'Ships in plastic-free packaging'],
};

/* ---------------------------------------------------------------- builder */

const MRP_UPLIFT = [0.45, 0.6, 0.32, 0.75, 0.25, 0.55, 0.4, 0.9, 0.35, 0.65];

const roundToTen = (n: number) => Math.round(n / 10) * 10;

function buildProducts(): Product[] {
  const products: Product[] = [];
  const seenSlugs = new Set<string>();
  let i = 0;

  for (const [plp, seeds] of Object.entries(CATALOG)) {
    const meta = getSubCategoryByPlp(plp);
    if (!meta) {
      throw new Error(`Unknown catalog plp slug: ${plp}`);
    }
    const group = meta.sub.imageGroup as ImageGroup;
    const pool = IMG[group] as readonly string[];
    const sizes = SIZE_SETS[plp] ?? (meta.parentKey === 'men' ? MEN_SIZES : APPAREL_SIZES);

    seeds.forEach(([name, brand, price], seedIndex) => {
      const index = i++;
      const uplift = MRP_UPLIFT[index % MRP_UPLIFT.length];
      const mrp = roundToTen(price * (1 + uplift));
      const discount = discountOf(price, mrp);

      const base = slugify(`${name}-${brand}`);
      let slug = base;
      if (seenSlugs.has(slug)) slug = `${base}-${index + 1}`;
      seenSlugs.add(slug);

      const colorStart = (index * 5) % COLOR_POOL.length;
      const colors = [0, 1, 2].map((n) => COLOR_POOL[(colorStart + n * 3) % COLOR_POOL.length]);
      const uniqueColors = Array.from(new Map(colors.map((c) => [c.name, c])).values());

      const imageStart = (seedIndex * 2 + index) % pool.length;
      const images = [0, 1, 2].map((n) => unsplash(pool[(imageStart + n) % pool.length]));

      const occasionList = OCCASIONS[meta.parentKey] ?? ['Everyday'];
      const fitList = FITS[meta.parentKey] ?? ['Regular'];
      const materialList = MATERIALS[meta.parentKey] ?? ['Cotton blend'];

      const occasion = [occasionList[index % occasionList.length]];
      const secondaryOccasion = occasionList[(index + 2) % occasionList.length];
      if (secondaryOccasion !== occasion[0]) occasion.push(secondaryOccasion);

      const subTitle = meta.sub.title.toLowerCase();

      products.push({
        id: `rf${String(index + 1).padStart(3, '0')}`,
        slug,
        name,
        brand,
        category: meta.parentKey,
        subcategory: plp,
        plp,
        price,
        mrp,
        discount,
        sizes,
        colors: uniqueColors,
        images,
        description: (DESCRIPTION[meta.parentKey] ?? DESCRIPTION.women)(name, brand),
        details: DETAIL_LINES[meta.parentKey] ?? DETAIL_LINES.women,
        rating: Math.round((3.6 + ((index * 7) % 14) / 10) * 10) / 10,
        reviews: 46 + ((index * 137) % 2400),
        tags: [
          subTitle,
          meta.parentTitle.toLowerCase(),
          ...occasion.map((o) => o.toLowerCase()),
          discount >= 45 ? 'big sale' : 'new in',
        ],
        occasion: occasion as Occasion[],
        fit: fitList[index % fitList.length] as Fit,
        material: materialList[index % materialList.length],
      });
    });
  }

  return products;
}

export const PRODUCTS: Product[] = buildProducts();

const PRODUCT_MAP: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.slug, p])
);

const BY_PLP: Record<string, Product[]> = PRODUCTS.reduce<Record<string, Product[]>>(
  (acc, product) => {
    (acc[product.plp] ??= []).push(product);
    return acc;
  },
  {}
);

/* --------------------------------------------------------------- selectors */

export const getAllProducts = (): Product[] => PRODUCTS;

export const getProductBySlug = (slug: string): Product | undefined => PRODUCT_MAP[slug];

export const getProductsByPlp = (plp: string): Product[] => BY_PLP[plp] ?? [];

export const getProductsByIds = (ids: string[]): Product[] =>
  ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));

export const getSaleProducts = (): Product[] =>
  PRODUCTS.filter((p) => p.discount >= 40).sort((a, b) => b.discount - a.discount);

export const getNewArrivals = (limit = 12): Product[] =>
  [...PRODUCTS].sort((a, b) => b.id.localeCompare(a.id)).slice(0, limit);

export const getTrending = (limit = 12): Product[] =>
  [...PRODUCTS].sort((a, b) => b.reviews - a.reviews).slice(0, limit);

export const getLuxeProducts = (limit = 12): Product[] =>
  PRODUCTS.filter((p) => p.category === 'luxe').slice(0, limit);

export const getRelatedProducts = (product: Product, limit = 8): Product[] => {
  const sameSub = getProductsByPlp(product.plp).filter((p) => p.slug !== product.slug);
  if (sameSub.length >= limit) return sameSub.slice(0, limit);
  const sameBrand = PRODUCTS.filter(
    (p) => p.brand === product.brand && p.slug !== product.slug && !sameSub.includes(p)
  );
  const sameCategory = PRODUCTS.filter(
    (p) => p.category === product.category && p.slug !== product.slug
  );
  return [...sameSub, ...sameBrand, ...sameCategory].slice(0, limit);
};

/** distinct values available for a given plp, used to build filter facets */
export const getFacets = (plp: string) => {
  const items = getProductsByPlp(plp);
  return {
    brands: Array.from(new Set(items.map((p) => p.brand))).sort(),
    colors: Array.from(
      new Map(items.flatMap((p) => p.colors).map((c) => [c.name, c])).values()
    ),
    sizes: Array.from(new Set(items.flatMap((p) => p.sizes))),
    occasions: Array.from(new Set(items.flatMap((p) => p.occasion))).sort(),
    fits: Array.from(new Set(items.map((p) => p.fit))).sort(),
    priceMin: items.length ? Math.min(...items.map((p) => p.price)) : 0,
    priceMax: items.length ? Math.max(...items.map((p) => p.price)) : 10000,
    discounts: Array.from(new Set(items.map((p) => p.discount))).sort((a, b) => b - a),
  };
};

/** every plp slug that has at least one product (used for static params) */
export const PRODUCT_PLP_SLUGS = Object.keys(BY_PLP);

export const SUB_META = Object.fromEntries(
  ALL_SUBCATEGORIES.map((entry) => [entry.sub.plp, entry])
);