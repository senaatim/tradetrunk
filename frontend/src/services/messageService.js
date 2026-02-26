import api from './api';

export const sendMessage = (data) => api.post('/messages', data);
export const getConversations = () => api.get('/messages/conversations');
export const getConversation = (id) => api.get(`/messages/conversations/${id}`);
export const markConversationRead = (id) => api.put(`/messages/conversations/${id}/read`);
