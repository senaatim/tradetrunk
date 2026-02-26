import api from './api';

export const adminLogin = (email, password) => api.post('/auth/login', { email, password });
export const getMe = () => api.get('/auth/me');

export const getDashboard = () => api.get('/admin/dashboard');

export const getUsers = (params) => api.get('/admin/users', { params });
export const updateUserRole = (id, role) => api.put(`/admin/users/${id}/role`, { role });
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);

export const getProducts = (params) => api.get('/admin/products', { params });
export const updateProductStatus = (id, status) => api.put(`/admin/products/${id}/status`, { status });
export const deleteProduct = (id) => api.delete(`/admin/products/${id}`);

export const getOrders = (params) => api.get('/admin/orders', { params });
export const getOrderDetail = (id) => api.get(`/admin/orders/${id}`);
export const updateOrderStatus = (id, status) => api.put(`/admin/orders/${id}/status`, { status });

export const getCategories = () => api.get('/admin/categories');
export const createCategory = (data) => api.post('/admin/categories', data);
export const updateCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`);

export const getReports = (params) => api.get('/admin/reports', { params });
