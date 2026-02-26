import api from './api';

export const createOrder = (data) => api.post('/orders', data);
export const getOrders = (role) => api.get('/orders', { params: { role } });
export const getOrder = (id) => api.get(`/orders/${id}`);
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { status });
