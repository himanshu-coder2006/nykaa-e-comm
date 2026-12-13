import { API_BASE, api } from '@/lib/api';

const qs = (params: any = {}) => {
  const s = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') s.set(k, String(v));
  });
  const t = s.toString();
  return t ? `?${t}` : '';
};

export const adminApi = {
  dashboard: () => api.get('/admin/dashboard'),
  orders: (p: any = {}) => api.get(`/admin/orders${qs(p)}`),
  order: (id: string) => api.get(`/admin/orders/${id}`),
  updateOrderStatus: (id: string, data: any) => api.put(`/admin/orders/${id}/status`, data),
  cancelOrder: (id: string) => api.post(`/admin/orders/${id}/cancel`),
  addOrderNote: (id: string, text: string) => api.post(`/admin/orders/${id}/notes`, { text }),
  refundOrder: (id: string, data: any) => api.post(`/admin/orders/${id}/refund`, data),

  products: (p: any = {}) => api.get(`/admin/products${qs(p)}`),
  createProduct: (data: any) => api.post('/products', data),
  updateProduct: (id: string, data: any) => api.put(`/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/products/${id}`),

  categories: (p: any = {}) => api.get(`/admin/categories${qs(p)}`),
  createCategory: (data: any) => api.post('/categories', data),
  updateCategory: (id: string, data: any) => api.put(`/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/categories/${id}`),

  brands: (p: any = {}) => api.get(`/admin/brands${qs(p)}`),
  createBrand: (data: any) => api.post('/brands', data),
  updateBrand: (id: string, data: any) => api.put(`/brands/${id}`, data),
  deleteBrand: (id: string) => api.delete(`/brands/${id}`),

  customers: (p: any = {}) => api.get(`/admin/customers${qs(p)}`),
  customer: (id: string) => api.get(`/admin/customers/${id}`),
  toggleBlock: (id: string) => api.put(`/admin/customers/${id}/block`),

  coupons: (p: any = {}) => api.get(`/coupons${qs(p)}`),
  createCoupon: (data: any) => api.post('/coupons', data),
  updateCoupon: (id: string, data: any) => api.put(`/coupons/${id}`, data),
  deleteCoupon: (id: string) => api.delete(`/coupons/${id}`),

  inventory: (p: any = {}) => api.get(`/admin/inventory${qs(p)}`),
  updateInventory: (productId: string, data: any) => api.put(`/admin/inventory/${productId}`, data),

  reviews: (p: any = {}) => api.get(`/admin/reviews${qs(p)}`),
  updateReviewStatus: (id: string, data: any) => api.put(`/reviews/${id}/status`, data),
  deleteReview: (id: string) => api.delete(`/reviews/${id}`),

  banners: () => api.get('/banners'),
  createBanner: (data: any) => api.post('/banners', data),
  updateBanner: (id: string, data: any) => api.put(`/banners/${id}`, data),
  deleteBanner: (id: string) => api.delete(`/banners/${id}`),

  reports: {
    sales: (p: any = {}) => api.get(`/admin/reports/sales${qs(p)}`),
    products: () => api.get('/admin/reports/products'),
    customers: () => api.get('/admin/reports/customers'),
  },

  settings: () => api.get('/settings/admin'),
  updateSettings: (data: any) => api.put('/settings/admin', data),
  publicSettings: () => api.get('/settings/public'),

  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const response: any = await api.post('/admin/uploads', form);
    const origin = new URL(API_BASE).origin;
    return {
      ...response,
      data: { ...response.data, url: new URL(response.data.url, origin).href },
    };
  },
  uploadImages: async (files: File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append('files', file));
    const response: any = await api.post('/admin/uploads', form);
    const origin = new URL(API_BASE).origin;
    const uploadedFiles = Array.isArray(response.data?.files)
      ? response.data.files
      : response.data?.url ? [response.data] : [];
    return {
      ...response,
      data: {
        ...response.data,
        files: uploadedFiles.map((file: { url: string }) => ({
          ...file,
          url: new URL(file.url, origin).href,
        })),
      },
    };
  },

  subscribers: (p: any = {}) => api.get(`/admin/subscribers${qs(p)}`),
  createSubscriber: (data: any) => api.post('/admin/subscribers', data),
  updateSubscriber: (id: string, data: any) => api.put(`/admin/subscribers/${id}`, data),
  deleteSubscriber: (id: string) => api.delete(`/admin/subscribers/${id}`),
  unsubscribeSubscriber: (id: string, reason?: string) => api.put(`/admin/subscribers/${id}/unsubscribe`, { reason }),
  exportSubscribers: () => `${(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1')}/admin/subscribers/export.csv`,
  importSubscribers: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/admin/subscribers/import.csv', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  syncSubscribers: () => api.post('/admin/subscribers/sync', {}),

  campaigns: (p: any = {}) => api.get(`/admin/campaigns${qs(p)}`),
  campaign: (id: string) => api.get(`/admin/campaigns/${id}`),
  createCampaign: (data: any) => api.post('/admin/campaigns', data),
  updateCampaign: (id: string, data: any) => api.put(`/admin/campaigns/${id}`, data),
  deleteCampaign: (id: string) => api.delete(`/admin/campaigns/${id}`),
  sendCampaign: (id: string) => api.post(`/admin/campaigns/${id}/send`),
  testCampaign: (id: string, email: string) => api.post(`/admin/campaigns/${id}/test`, { email }),
  scheduleCampaign: (id: string, sendAt: string) => api.post(`/admin/campaigns/${id}/schedule`, { sendAt }),
  campaignStats: (id: string) => api.get(`/admin/campaigns/${id}/stats`),

  admins: () => api.get('/admin/admins'),
  createAdmin: (data: any) => api.post('/admin/admins', data),
  updateAdmin: (id: string, data: any) => api.put(`/admin/admins/${id}`, data),

  auditLogs: (p: any = {}) => api.get(`/admin/audit${qs(p)}`),

  exportOrders: () => `${process.env.NEXT_PUBLIC_API_URL}/admin/exports/orders.csv`,
  exportProducts: () => `${process.env.NEXT_PUBLIC_API_URL}/admin/exports/products.csv`,
  exportUsers: () => `${process.env.NEXT_PUBLIC_API_URL}/admin/exports/users.csv`,
};
