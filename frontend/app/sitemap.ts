import type { MetadataRoute } from 'next';
import { PRODUCTS, PRODUCT_PLP_SLUGS } from '@/lib/catalog';
import { ALL_SUBCATEGORIES, CATEGORIES } from '@/data/categories';
import { BRANDS } from '@/data/brands';
import { CURATED_PAGES } from '@/data/curated';
import { INFO_PAGES } from '@/data/content';

const BASE = 'https://reflect.example';

const STATIC_ROUTES = [
  '',
  '/sale',
  '/brands',
  '/wishlist',
  '/cart',
  '/account',
  '/search',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const home: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${BASE}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.5,
  }));

  const categories: MetadataRoute.Sitemap = CATEGORIES.map((group) => ({
    url: `${BASE}${group.route}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  const subcategories: MetadataRoute.Sitemap = ALL_SUBCATEGORIES.map((entry) => ({
    url: `${BASE}${entry.parentRoute}/${entry.sub.slug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  const plps: MetadataRoute.Sitemap = PRODUCT_PLP_SLUGS.map((plp) => ({
    url: `${BASE}/c/${plp}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.7,
  }));

  const products: MetadataRoute.Sitemap = PRODUCTS.map((product) => ({
    url: `${BASE}/p/${product.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  const brands: MetadataRoute.Sitemap = BRANDS.map((brand) => ({
    url: `${BASE}/brands/${brand.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  const curated: MetadataRoute.Sitemap = CURATED_PAGES.map((page) => ({
    url: `${BASE}${page.route}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const info: MetadataRoute.Sitemap = INFO_PAGES.map((page) => ({
    url: `${BASE}/${page.slug}`,
    lastModified: now,
    changeFrequency: 'yearly',
    priority: 0.4,
  }));

  return [...home, ...categories, ...subcategories, ...plps, ...products, ...brands, ...curated, ...info];
}