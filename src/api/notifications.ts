import apiClient from './client';
import { API_ENDPOINTS } from '../constants/api';
import type { Notification } from '../types';

export const notificationsApi = {
  getAll: () =>
    apiClient.get<Notification[]>(API_ENDPOINTS.NOTIFICATIONS),

  markRead: (notifId: string) =>
    apiClient.post(API_ENDPOINTS.NOTIFICATION_READ(notifId)),

  markUnread: (notifId: string) =>
    apiClient.post(API_ENDPOINTS.NOTIFICATION_UNREAD(notifId)),

  clearAll: () =>
    apiClient.delete(API_ENDPOINTS.NOTIFICATIONS_CLEAR),

  deleteOne: (notifId: string) =>
    apiClient.delete(API_ENDPOINTS.NOTIFICATION_DELETE(notifId)),
};
