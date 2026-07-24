import api from './axios';

export const deliveryAPI = {
  getAvailable: () => api.get('/delivery/available'),
  getMyDeliveries: () => api.get('/delivery/my'),
  acceptDelivery: (id) => api.patch(`/delivery/${id}/accept`),
  markDelivered: (id) => api.patch(`/delivery/${id}/deliver`),
  getAvailablePersons: () => api.get('/delivery/persons'),
  updatePaymentMode: (mode) => api.put('/delivery/payment-mode', { mode }),
};
