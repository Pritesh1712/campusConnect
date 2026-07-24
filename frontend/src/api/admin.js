import api from './axios';

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  toggleBlockUser: (id) => api.patch(`/admin/users/${id}/block`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getShops: () => api.get('/admin/shops'),
  approveShop: (id, isApproved) => api.patch(`/admin/shops/${id}/approve`, { isApproved }),
};
