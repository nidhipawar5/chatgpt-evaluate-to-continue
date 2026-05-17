import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '';

const http = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
});

export const sendMessage = (conversationId, content) =>
  http.post('/api/chat/message', { conversationId, content });

export const handleFollowUp = (messageId, selectedOption) =>
  http.post('/api/chat/follow-up', { messageId, selectedOption });

export const getConversations = () => http.get('/api/conversations');

export const getConversation = (id) => http.get(`/api/conversations/${id}`);

export const deleteConversation = (id) => http.delete(`/api/conversations/${id}`);

export const submitFeedback = (messageId, feedback) =>
  http.post('/api/feedback', { messageId, feedback });
