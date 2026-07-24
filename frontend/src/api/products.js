import api from './axios';

export const productsAPI = {
  getByShop: (shopId) => api.get(`/products/shop/${shopId}`),
  getById: (id) => api.get(`/products/${id}`),
  getMyProducts: () => api.get('/products/shopkeeper/my'),
  create: (formData) => api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/products/${id}`),
};
