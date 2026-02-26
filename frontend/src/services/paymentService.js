import api from './api';

export const initializePayment = (order_id) => api.post('/payments/initialize', { order_id });
export const verifyPayment = (reference) => api.get(`/payments/verify/${reference}`);
