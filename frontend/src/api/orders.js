import api from './axios';

export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my'),
  getShopOrders: () => api.get('/orders/shop'),
  getAllOrders: () => api.get('/orders/all'),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  assignDelivery: (id, deliveryPersonId) => api.patch(`/orders/${id}/assign`, { deliveryPersonId }),
  createRazorpayOrder: (amount) => api.post('/orders/razorpay/create', { amount }),
  verifyRazorpayPayment: (data) => api.post('/orders/razorpay/verify', data),
};
