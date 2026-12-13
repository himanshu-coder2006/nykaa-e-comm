import { api, getSessionId } from '@/lib/api';

export const productService = {
  list: (params: Record<string, any> = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') qs.set(k, String(v)); });
    return api.get(`/products?${qs.toString()}`);
  },
  bySlug: (slug: string) => api.get(`/products/slug/${slug}`),
  byId: (id: string) => api.get(`/products/${id}`),
  facets: (params: Record<string, any> = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v) qs.set(k, String(v)); });
    return api.get(`/products/facets?${qs.toString()}`);
  },
};

export const categoryService = {
  list: () => api.get('/categories'),
  byKey: (key: string) => api.get(`/categories/${key}`),
};

export const brandService = {
  list: () => api.get('/brands'),
  bySlug: (slug: string) => api.get(`/brands/${slug}`),
};

export const authService = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) => api.post('/auth/reset-password', { token, password }),
};

export const cartService = {
  get: () => api.get('/cart', { headers: { 'x-session-id': getSessionId() } } as any),
  add: (item: any) => api.post('/cart/items', item, { headers: { 'x-session-id': getSessionId() } } as any),
  update: (item: any) => api.put('/cart/items', item, { headers: { 'x-session-id': getSessionId() } } as any),
  remove: (item: any) => api.delete('/cart/items', { headers: { 'x-session-id': getSessionId() }, body: JSON.stringify(item) } as any),
  clear: () => api.delete('/cart', { headers: { 'x-session-id': getSessionId() } } as any),
  applyCoupon: (code: string) => api.post('/cart/coupon', { code }, { headers: { 'x-session-id': getSessionId() } } as any),
  removeCoupon: () => api.delete('/cart/coupon', { headers: { 'x-session-id': getSessionId() } } as any),
  merge: (sessionId: string) => api.post('/cart/merge', { sessionId }),
};

export const wishlistService = {
  get: () => api.get('/wishlist'),
  toggle: (slug: string) => api.post('/wishlist/toggle', { slug }),
  remove: (productId: string) => api.delete(`/wishlist/${productId}`),
  clear: () => api.delete('/wishlist'),
  moveToCart: (slug: string) => api.post('/wishlist/move-to-cart', { slug }),
};

export const orderService = {
  create: (data: any) => api.post('/orders', data),
  list: () => api.get('/orders'),
  get: (id: string) => api.get(`/orders/${id}`),
  cancel: (id: string) => api.post(`/orders/${id}/cancel`),
};

export const userService = {
  profile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  addresses: () => api.get('/users/addresses'),
  addAddress: (data: any) => api.post('/users/addresses', data),
  updateAddress: (id: string, data: any) => api.put(`/users/addresses/${id}`, data),
  deleteAddress: (id: string) => api.delete(`/users/addresses/${id}`),
  orders: () => api.get('/users/orders'),
};

export const paymentService = {
  createRazorpayOrder: (orderId: string) => api.post('/payments/razorpay/order', { orderId }),
  verify: (data: any) => api.post('/payments/razorpay/verify', data),
};

export const reviewService = {
  list: (productId: string) => api.get(`/reviews/product/${productId}`),
  create: (productId: string, data: any) => api.post(`/reviews/product/${productId}`, data),
};

export const couponService = {
  // admin only; public validation happens via cart
};