import api from './api';

export const createReview = (data) => api.post('/reviews', data);
export const getUserReviews = (userId) => api.get(`/reviews/user/${userId}`);
export const getProductReviews = (productId) => api.get(`/reviews/product/${productId}`);
