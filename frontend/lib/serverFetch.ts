'use server';

/**
 * Server-side fetch to the backend API with static fallback.
 * Tries the live API first; falls back to local mock data if the backend
 * is unreachable (e.g. during `next build` without the backend running).
 */
const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '');

// Map backend MongoDB _id → frontend id so existing UI keeps working
function mapProduct(p: any): any {
  if (!p) return p;
  return {
    ...p,
    id: p._id || p.id,
    brandRef: p.brandRef || null,
  };
}

async function apiFetch<T = any>(path: string, init?: RequestInit): Promise<T> {
  if (!API_BASE) throw new Error('NEXT_PUBLIC_API_URL is not configured');
  const url = `${API_BASE}${path.startsWith('/') ? path : '/' + path}`;
  const res = await fetch(url, {
    cache: 'no-store',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`API ${path} returned ${res.status}`);
  return (await res.json()) as T;
}

export async function fetchProducts(params: Record<string, string | number | boolean> = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  try {
    const data = await apiFetch<{ data: any[]; pagination: any }>(`/products?${qs.toString()}`);
    return { products: (data.data || []).map(mapProduct), pagination: data.pagination };
  } catch (e) {
    // Fallback: static catalog
    const { PRODUCTS, getProductsByPlp, getSaleProducts } = await import('@/lib/catalog');
    const plp = params.plp as string | undefined;
    const products = plp ? getProductsByPlp(plp) : PRODUCTS;
    return { products, pagination: { page: 1, limit: products.length, total: products.length, pages: 1 } };
  }
}

export async function fetchProductBySlug(slug: string) {
  try {
    const data = await apiFetch<{ data: any }>(`/products/slug/${slug}`);
    return { product: data.data ? mapProduct(data.data) : null };
  } catch (e) {
    const { getProductBySlug } = await import('@/lib/catalog');
    const product = getProductBySlug(slug);
    return { product };
  }
}

export async function fetchProductById(id: string) {
  try {
    const data = await apiFetch<{ data: any }>(`/products/${id}`);
    return { product: data.data ? mapProduct(data.data) : null };
  } catch (e) {
    const { getProductsByIds } = await import('@/lib/catalog');
    const product = getProductsByIds([id])[0];
    return { product };
  }
}

export async function fetchFacets(params: Record<string, string> = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v) qs.set(k, v); });
  try {
    const data = await apiFetch<{ data: any }>(`/products/facets?${qs.toString()}`);
    return { facets: data.data };
  } catch (e) {
    const { getFacets } = await import('@/lib/catalog');
    const plp = params.plp as string | undefined;
    return { facets: plp ? getFacets(plp) : { brands: [], colors: [], sizes: [], occasions: [], fits: [], priceMin: 0, priceMax: 10000, discounts: [] } };
  }
}

export async function fetchCategories() {
  try {
    const data = await apiFetch<{ data: any[] }>('/categories');
    return { categories: data.data };
  } catch (e) {
    const { CATEGORIES } = await import('@/data/categories');
    return { categories: CATEGORIES };
  }
}

export async function fetchCategoryByKey(key: string) {
  try {
    const data = await apiFetch<{ data: any }>(`/categories/${key}`);
    return { category: data.data };
  } catch (e) {
    const { CATEGORY_MAP } = await import('@/data/categories');
    return { category: CATEGORY_MAP[key as keyof typeof CATEGORY_MAP] };
  }
}

export async function fetchBrands() {
  try {
    const data = await apiFetch<{ data: any[] }>('/brands');
    return { brands: data.data };
  } catch (e) {
    const { BRANDS } = await import('@/data/brands');
    return { brands: BRANDS };
  }
}

export async function fetchBrandBySlug(slug: string) {
  try {
    const data = await apiFetch<{ data: any }>(`/brands/${slug}`);
    return { brand: data.data };
  } catch (e) {
    const { BRAND_MAP } = await import('@/data/brands');
    return { brand: BRAND_MAP[slug] };
  }
}

export async function fetchBanners(placement?: string) {
  const qs = placement ? `?placement=${encodeURIComponent(placement)}` : '';
  try {
    const data = await apiFetch<{ data: any[] }>(`/banners${qs}`);
    const banners = (data.data || [])
      .filter((b: any) => b.isActive !== false)
      .sort((a: any, b: any) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
    return { banners };
  } catch (e) {
    // Fallback: static promo cards from data/home
    const { PROMO_CARDS } = await import('@/data/home');
    const banners = PROMO_CARDS.map((card) => ({
      _id: card.title.toLowerCase().replace(/\s+/g, '-'),
      title: card.title,
      subtitle: card.subtitle,
      image: card.image,
      link: card.href,
      placement: 'home-promo',
      isActive: true,
      sortOrder: 0,
    }));
    return { banners };
  }
}

export async function fetchSearch(query: string, filter = 'all') {
  try {
    const data = await apiFetch<{ data: any[] }>(`/products?search=${encodeURIComponent(query)}&limit=100`);
    let products = data.data;
    if (filter !== 'all') products = products.filter((p: any) => p.category === filter);
    return { products };
  } catch (e) {
    const { PRODUCTS } = await import('@/lib/catalog');
    const { searchProducts } = await import('@/lib/search');
    const hits = searchProducts(query, 100).map((h: any) => h.product);
    const products = filter === 'all' ? hits : hits.filter((p: any) => p.category === filter);
    return { products };
  }
}

export async function fetchCategoryByPlp(plp: string) {
  try {
    const data = await apiFetch<{ data: any[] }>('/categories');
    for (const c of data.data) {
      const sub = (c.subcategories || []).find((s: any) => s.plp === plp);
      if (sub) {
        return { category: { ...c, sub, parentRoute: c.route, parentKey: c.key, parentTitle: c.title } };
      }
    }
    return { category: null };
  } catch (e) {
    const { getSubCategoryByPlp } = await import('@/data/categories');
    return { category: getSubCategoryByPlp(plp) || null };
  }
}

export async function fetchRelatedProducts(category: string, excludeSlug: string, limit = 8) {
  try {
    const data = await apiFetch<{ data: any[] }>(`/products?category=${encodeURIComponent(category)}&limit=${limit * 3}`);
    const related = (data.data || [])
      .map(mapProduct)
      .filter((p: any) => p.slug !== excludeSlug)
      .slice(0, limit);
    return { related };
  } catch (e) {
    const { getProductBySlug, getRelatedProducts } = await import('@/lib/catalog');
    const product = getProductBySlug(excludeSlug);
    if (!product) return { related: [] };
    return { related: getRelatedProducts(product, limit) };
  }
}

export async function fetchAllProductSlugs() {
  try {
    const data = await apiFetch<{ data: any[] }>('/products?limit=1000');
    return data.data.map((p: any) => p.slug);
  } catch (e) {
    const { PRODUCTS } = await import('@/lib/catalog');
    return PRODUCTS.map((p) => p.slug);
  }
}

export async function fetchAllPLPSlugs() {
  try {
    const data = await apiFetch<{ data: any[] }>('/products?limit=1000');
    const plps = [...new Set(data.data.map((p: any) => p.plp))];
    return plps;
  } catch (e) {
    const { PRODUCT_PLP_SLUGS } = await import('@/lib/catalog');
    return PRODUCT_PLP_SLUGS;
  }
}

export async function fetchAllCategoryKeys() {
  try {
    const data = await apiFetch<{ data: any[] }>('/categories');
    return data.data.map((c: any) => c.key);
  } catch (e) {
    const { CATEGORIES } = await import('@/data/categories');
    return CATEGORIES.map((c) => c.key);
  }
}

export async function fetchAllSubcategoryParams() {
  try {
    const data = await apiFetch<{ data: any[] }>('/categories');
    const params: Array<{ slug: string; sub: string }> = [];
    for (const c of data.data) {
      for (const s of (c.subcategories || [])) {
        params.push({ slug: c.key, sub: s.slug });
      }
    }
    return params;
  } catch (e) {
    const { ALL_SUBCATEGORIES } = await import('@/data/categories');
    return ALL_SUBCATEGORIES.map((e) => ({ slug: e.parentKey, sub: e.sub.slug }));
  }
}

export async function fetchAllBrandSlugs() {
  try {
    const data = await apiFetch<{ data: any[] }>('/brands');
    return data.data.map((b: any) => b.slug);
  } catch (e) {
    const { BRANDS } = await import('@/data/brands');
    return BRANDS.map((b) => b.slug);
  }
}