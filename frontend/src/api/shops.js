import api from './axios';

export const shopsAPI = {
  getAll: () => api.get('/shops'),
  getById: (id) => api.get(`/shops/${id}`),
  getMyShop: () => api.get('/shops/shopkeeper/my'),
  create: (formData) => api.post('/shops', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/shops/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/shops/${id}`),
};
