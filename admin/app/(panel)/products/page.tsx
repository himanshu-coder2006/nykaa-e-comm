'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Pencil, Plus, Trash2 } from '@/lib/icons';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { adminApi } from '@/lib/adminApi';
import { discountOf, inr } from '@/lib/format';
import { toast } from '@/store/useToast';
import { EmptyRow, formatDate, PageHeader, Panel, StatusPill } from '@/components/admin/ui';

interface Product {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  subcategory?: string;
  plp?: string;
  price: number;
  mrp: number;
  stock?: number;
  images?: string[];
  description?: string;
  sizes?: string[];
  colors?: any[];
  isActive?: boolean;
  isFeatured?: boolean;
  createdAt?: string;
}

interface Draft {
  name: string;
  brand: string;
  category: string;
  subcategory: string;
  plp: string;
  price: string;
  mrp: string;
  stock: string;
  sizes: string;
  image: string;
  description: string;
  isActive: boolean;
  isFeatured: boolean;
}

const EMPTY_DRAFT: Draft = {
  name: '',
  brand: '',
  category: '',
  subcategory: '',
  plp: '',
  price: '',
  mrp: '',
  stock: '0',
  sizes: 'XS, S, M, L, XL',
  image: '',
  description: '',
  isActive: true,
  isFeatured: false,
};

const fromProduct = (product: Product): Draft => ({
  name: product.name,
  brand: product.brand,
  category: product.category,
  subcategory: product.subcategory || '',
  plp: product.plp || product.subcategory || '',
  price: String(product.price),
  mrp: String(product.mrp),
  stock: String(product.stock ?? 0),
  sizes: (product.sizes || []).join(', '),
  image: (product.images || []).join('\n'),
  description: product.description || '',
  isActive: product.isActive !== false,
  isFeatured: Boolean(product.isFeatured),
});

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<{ key: string; title: string }[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res: any = await adminApi.products({ page, limit: 20, status, search: query, sort: 'newest' });
      setProducts(res.data || []);
      setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
    } catch (e: any) {
      setError(e?.message || 'Unable to load products');
    } finally {
      setLoading(false);
    }
  }, [page, status, query]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.brands({ limit: 100 }).catch(() => ({ data: [] })),
      adminApi.categories({ limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([brandRes, categoryRes]: any[]) => {
      if (!active) return;
      const brandNames = (brandRes.data || []).map((item: any) => item.name).filter(Boolean);
      const cats = (categoryRes.data || []).map((item: any) => ({
        key: item.key || item.title,
        title: item.title || item.key,
      }));
      if (brandNames.length) setBrands(brandNames);
      if (cats.length) setCategories(cats);
    });
    return () => { active = false; };
  }, []);

  const categoryOptions = useMemo(() => {
    const base = categories.length ? categories : [
      { key: 'women', title: 'Women' },
      { key: 'men', title: 'Men' },
      { key: 'kids', title: 'Kids' },
      { key: 'home-living', title: 'Home & Living' },
      { key: 'gadgets-tech', title: 'Gadgets & Tech' },
    ];
    const keys = new Set(base.map((item) => item.key));
    if (draft.category && !keys.has(draft.category)) {
      return [...base, { key: draft.category, title: draft.category }];
    }
    return base;
  }, [categories, draft.category]);

  const brandOptions = useMemo(() => {
    const keys = new Set(brands);
    return draft.brand && !keys.has(draft.brand) ? [...brands, draft.brand] : brands;
  }, [brands, draft.brand]);
  const draftImages = draft.image.split(/[\n,]+/).map((url) => url.trim()).filter(Boolean);

  const openNew = () => {
    setEditing('new');
    setDraft({ ...EMPTY_DRAFT, category: categoryOptions[0]?.key || '', brand: brandOptions[0] || '' });
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setDraft(fromProduct(product));
    setConfirmId(null);
  };

  const closeForm = () => { setEditing(null); setSaving(false); };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = Array.from(input.files || []);
    input.value = '';
    if (!files.length) return;
    if (files.length > 10) {
      toast('Choose up to 10 images at a time.', 'error');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const invalidFile = files.find((file) => !allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024);
    if (invalidFile) {
      toast(`${invalidFile.name}: choose a JPG, PNG, WebP, or GIF image up to 5 MB.`, 'error');
      return;
    }

    setUploadingImages(true);
    try {
      const response: any = await adminApi.uploadImages(files);
      const uploadedUrls = (response.data?.files || []).map((file: { url: string }) => file.url).filter(Boolean);
      if (uploadedUrls.length !== files.length) throw new Error('The server did not return all uploaded image files');
      setDraft((current) => {
        const currentImages = current.image.split(/[\n,]+/).map((url) => url.trim()).filter(Boolean);
        return { ...current, image: [...currentImages, ...uploadedUrls].join('\n') };
      });
      toast(`${uploadedUrls.length} image${uploadedUrls.length === 1 ? '' : 's'} uploaded`);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Image upload failed', 'error');
    } finally {
      setUploadingImages(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const category = draft.category.trim();
      const plp = draft.plp.trim() || category;
      const price = Number(draft.price);
      const mrp = Number(draft.mrp);
      const sizes = draft.sizes.split(',').map((s) => s.trim()).filter(Boolean);
      const images = draft.image.trim()
        ? draft.image.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean)
        : editing === 'new' ? [] : (editing as Product).images || [];
      const colors = editing !== 'new' && (editing as Product).colors?.length
        ? (editing as Product).colors
        : [{ name: 'Black', hex: '#111111' }];

      const payload: Record<string, unknown> = {
        name: draft.name.trim(),
        brand: draft.brand.trim(),
        category,
        subcategory: draft.subcategory.trim() || plp,
        plp,
        price,
        mrp,
        discount: discountOf(price, mrp),
        sizes,
        colors,
        images,
        description: draft.description.trim(),
        stock: Number(draft.stock) || 0,
        isActive: draft.isActive,
        isFeatured: draft.isFeatured,
      };

      if (editing === 'new') {
        await adminApi.createProduct(payload);
        toast('Product created');
      } else {
        await adminApi.updateProduct((editing as Product)._id, payload);
        toast('Product updated');
      }
      closeForm();
      await load();
    } catch (e: any) {
      toast(e?.message || 'Could not save product');
      setSaving(false);
    }
  };

  const remove = async (product: Product) => {
    try {
      await adminApi.deleteProduct(product._id);
      toast('Product deleted');
      setConfirmId(null);
      await load();
    } catch (e: any) {
      toast(e?.message || 'Could not delete product');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description={`${pagination.total} product${pagination.total === 1 ? '' : 's'} in the catalogue.`}
        action={
          <Button onClick={openNew} data-testid="add-product" className="h-11">
            <Plus className="h-4 w-4" aria-hidden /> Add product
          </Button>
        }
      />

      <Panel
        title="Catalogue"
        action={
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setQuery(search.trim());
            }}
          >
            <Input
              aria-label="Search products"
              placeholder="Name, brand or category"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full sm:w-[210px]"
            />
            <select
              aria-label="Filter products by status"
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="h-10 border border-line bg-paper px-3 text-[12px] uppercase tracking-[0.08em] outline-none focus:border-ink"
            >
              <option value="">All products</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <Button type="submit" size="sm" className="h-10">Search</Button>
          </form>
        }
      >
        {error && <p className="border-b border-line bg-mist px-5 py-3 text-[12px]">{error}</p>}

        {loading ? (
          <div className="h-64 animate-pulse bg-mist/40" />
        ) : products.length === 0 ? (
          <EmptyRow message="No products found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-mist/60">
                  {['Product', 'Category', 'Price', 'Stock', 'Status', 'Added', ''].map((head) => (
                    <th key={head} className="ui-label px-4 py-3 font-medium">{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product._id}
                    data-testid={`product-row-${product._id}`}
                    className="border-b border-line last:border-0 hover:bg-mist/40"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 shrink-0 overflow-hidden border border-line bg-mist">
                          {product.images?.[0] && (
                            <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-medium">{product.name}</p>
                          <p className="ui-label mt-1 truncate">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[12px] text-muted">{product.category}</td>
                    <td className="px-4 py-4 text-[12px]">{inr(product.price || 0)}</td>
                    <td className="px-4 py-4 text-[12px]">{product.stock ?? 0}</td>
                    <td className="px-4 py-4">
                      <StatusPill status={product.isActive === false ? 'inactive' : 'active'} />
                    </td>
                    <td className="px-4 py-4 text-[12px] text-muted">{formatDate(product.createdAt)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          className="grid h-9 w-9 place-items-center border border-line transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        {confirmId === product._id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              data-testid={`confirm-delete-${product._id}`}
                              onClick={() => remove(product)}
                              className="border border-ink bg-ink px-2 py-2 text-[10px] uppercase tracking-[0.1em] text-paper"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              className="border border-line px-2 py-2 text-[10px] uppercase tracking-[0.1em]"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            data-testid={`delete-product-${product._id}`}
                            onClick={() => setConfirmId(product._id)}
                            aria-label={`Delete ${product.name}`}
                            className="grid h-9 w-9 place-items-center border border-line transition-colors hover:border-ink"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-4">
            <span className="ui-label">Page {pagination.page} of {pagination.pages}</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="ghost" size="sm" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        )}
      </Panel>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 px-4 py-10" role="dialog" aria-modal="true">
          <form
            data-testid="product-form"
            onSubmit={save}
            className="w-full max-w-[720px] border border-line bg-paper p-6 shadow-2xl md:p-8"
          >
            <div className="flex items-start justify-between border-b border-line pb-5">
              <div>
                <p className="ui-label">{editing === 'new' ? 'New catalogue item' : 'Edit catalogue item'}</p>
                <h2 className="mt-2 text-[28px] font-semibold leading-none">
                  {editing === 'new' ? 'Add product' : 'Edit product'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
                className="grid h-10 w-10 place-items-center border border-line text-[18px] leading-none transition-colors hover:bg-ink hover:text-paper"
              >
                ×
              </button>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <Label>Product name</Label>
                <Input
                  data-testid="product-name"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="e.g. Oversized Cotton Shirt"
                  minLength={2}
                  required
                />
              </div>

              <div>
                <Label>Brand</Label>
                {brandOptions.length ? (
                  <select
                    data-testid="product-brand"
                    value={draft.brand}
                    onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
                    className="h-11 w-full border border-line bg-paper px-4 text-[13px] outline-none focus:border-ink"
                    required
                  >
                    <option value="">Select brand</option>
                    {brandOptions.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
                  </select>
                ) : (
                  <Input
                    value={draft.brand}
                    onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
                    required
                  />
                )}
              </div>

              <div>
                <Label>Category</Label>
                <select
                  data-testid="product-category"
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value, plp: e.target.value })}
                  className="h-11 w-full border border-line bg-paper px-4 text-[13px] outline-none focus:border-ink"
                  required
                >
                  <option value="">Select category</option>
                  {categoryOptions.map((item) => <option key={item.key} value={item.key}>{item.title}</option>)}
                </select>
              </div>

              <div>
                <Label>Subcategory</Label>
                <Input
                  value={draft.subcategory}
                  onChange={(e) => setDraft({ ...draft, subcategory: e.target.value })}
                  placeholder="e.g. women-westernwear"
                />
              </div>

              <div>
                <Label>PLP</Label>
                <Input
                  value={draft.plp}
                  onChange={(e) => setDraft({ ...draft, plp: e.target.value })}
                  placeholder="e.g. women-westernwear"
                  required
                />
              </div>

              <div>
                <Label>Price (₹)</Label>
                <Input
                  data-testid="product-price"
                  type="number"
                  min={0}
                  step="1"
                  value={draft.price}
                  onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label>MRP (₹)</Label>
                <Input
                  data-testid="product-mrp"
                  type="number"
                  min={0}
                  step="1"
                  value={draft.mrp}
                  onChange={(e) => setDraft({ ...draft, mrp: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label>Stock</Label>
                <Input
                  type="number"
                  min={0}
                  step="1"
                  value={draft.stock}
                  onChange={(e) => setDraft({ ...draft, stock: e.target.value })}
                />
              </div>

              <div>
                <Label>Sizes</Label>
                <p className="mt-1 text-[11px] text-muted">Comma separated</p>
                <div className="mt-2">
                  <Input
                    value={draft.sizes}
                    onChange={(e) => setDraft({ ...draft, sizes: e.target.value })}
                    placeholder="XS, S, M, L"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Label>Product images</Label>
                    <p className="mt-1 text-[11px] text-muted">Upload images from your device. The first image is the product thumbnail.</p>
                  </div>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    className="hidden"
                    onChange={(event) => void handleImageUpload(event)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={uploadingImages || saving}
                    onClick={() => imageInputRef.current?.click()}
                  >
                    <Plus className="mr-1 h-4 w-4" aria-hidden />
                    {uploadingImages ? 'Uploading…' : 'Choose images'}
                  </Button>
                </div>
                <p className="mt-2 text-[11px] text-muted">JPG, PNG, WebP, or GIF · up to 5 MB each · choose up to 10 at a time</p>
                {draftImages.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {draftImages.map((url, index) => (
                      <div key={`${url}-${index}`} className="overflow-hidden border border-line bg-paper">
                        <div className="aspect-square bg-mist">
                          <img src={url} alt={`Product image ${index + 1}`} className="h-full w-full object-contain" />
                        </div>
                        <div className="flex items-center justify-between gap-2 border-t border-line p-2">
                          <span className="truncate text-[11px] text-muted">{index === 0 ? 'Thumbnail' : `Image ${index + 1}`}</span>
                          <div className="flex shrink-0 gap-1">
                            {index > 0 && (
                              <button
                                type="button"
                                className="border border-line px-2 py-1 text-[10px] hover:border-ink"
                                aria-label={`Set image ${index + 1} as thumbnail`}
                                onClick={() => setDraft((current) => {
                                  const images = current.image.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean);
                                  return { ...current, image: [images[index], ...images.filter((_, itemIndex) => itemIndex !== index)].join('\n') };
                                })}
                              >
                                Make first
                              </button>
                            )}
                            <button
                              type="button"
                              className="border border-line px-2 py-1 text-[10px] text-red-700 hover:border-red-700"
                              aria-label={`Remove image ${index + 1}`}
                              onClick={() => setDraft((current) => ({
                                ...current,
                                image: current.image.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean)
                                  .filter((_, itemIndex) => itemIndex !== index).join('\n'),
                              }))}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploadingImages || saving}
                    className="mt-4 flex min-h-32 w-full flex-col items-center justify-center gap-2 border border-dashed border-line bg-mist/30 text-xs text-muted transition-colors hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Plus className="h-5 w-5" aria-hidden />
                    <span>{uploadingImages ? 'Uploading images…' : 'Click to choose product images'}</span>
                  </button>
                )}
              </div>

              <div className="md:col-span-2">
                <Label>Description</Label>
                <div className="mt-2">
                  <textarea
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    rows={3}
                    className="w-full border border-line bg-paper px-4 py-3 text-[13px] outline-none focus:border-ink"
                    placeholder="Short product description"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-6 border-t border-line pt-5">
              <label className="flex items-center gap-2 text-[12px]">
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                  className="h-4 w-4 accent-ink"
                />
                Active
              </label>
              <label className="flex items-center gap-2 text-[12px]">
                <input
                  type="checkbox"
                  checked={draft.isFeatured}
                  onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
                  className="h-4 w-4 accent-ink"
                />
                Featured
              </label>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-end">
              <ButtonLink href="/products" variant="ghost" onClick={closeForm}>
                Cancel
              </ButtonLink>
              <Button type="submit" data-testid="save-product" disabled={saving || uploadingImages}>
                {saving ? 'Saving…' : uploadingImages ? 'Uploading images…' : editing === 'new' ? 'Create product' : 'Save changes'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
