import api from './axios';

export const reviewsAPI = {
  addReview: (data) => api.post('/reviews', data),
  getProductReviews: (productId) => api.get(`/reviews/product/${productId}`),
  getShopReviews: (shopId) => api.get(`/reviews/shop/${shopId}`),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
};
