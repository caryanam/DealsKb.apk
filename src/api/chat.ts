import apiClient from './client';
import { API_ENDPOINTS } from '../constants/api';
import type {
  ChatRequest,
  ChatConversation,
  ChatMessage,
  ChatRequestCreatePayload,
  ChatRequestRespondPayload,
  SendMessagePayload,
} from '../types';

export const chatApi = {
  createRequest: (data: ChatRequestCreatePayload) =>
    apiClient.post<ChatRequest>(API_ENDPOINTS.CHAT_REQUESTS_CREATE, data),

  getBuyerRequests: () =>
    apiClient.get<ChatRequest[]>(API_ENDPOINTS.CHAT_REQUESTS_BUYER),

  getSellerRequests: () =>
    apiClient.get<ChatRequest[]>(API_ENDPOINTS.CHAT_REQUESTS_SELLER),

  respondToRequest: (id: string, data: ChatRequestRespondPayload) => {
    const act = (data.action || '').toString().toLowerCase();
    const actionVal = (act === 'accept' || act === 'accepted') ? 'accept' : 'reject';
    return apiClient.patch(API_ENDPOINTS.CHAT_REQUEST_RESPOND(id), {
      action: actionVal,
      status: actionVal === 'accept' ? 'accepted' : 'rejected',
    });
  },

  getConversations: () =>
    apiClient.get<ChatConversation[]>(API_ENDPOINTS.CHATS),

  getOrCreateByProduct: (productId: string) =>
    apiClient.post<ChatConversation>(API_ENDPOINTS.CHAT_BY_PRODUCT(productId)),

  getConversation: (requestId: string) =>
    apiClient.get<ChatConversation>(API_ENDPOINTS.CHAT(requestId)),

  getMessages: (conversationId: string) =>
    apiClient.get<ChatMessage[]>(API_ENDPOINTS.CHAT_MESSAGES(conversationId)),

  sendMessage: (conversationId: string, data: SendMessagePayload) =>
    apiClient.post<ChatMessage>(API_ENDPOINTS.CHAT_MESSAGES(conversationId), data),

  markRead: (conversationId: string) =>
    apiClient.post(API_ENDPOINTS.CHAT_READ(conversationId)),
};
