import apiClient from './client';
import { API_ENDPOINTS } from '../constants/api';
import type {
  User,
  Product,
  Report,
  AdminAnalytics,
  CommunityRequest,
  AdminReportAction,
  ProductReviewPayload,
} from '../types';

export const adminApi = {
  getUsers: (params?: { search?: string; role?: string }) =>
    apiClient.get<User[]>(API_ENDPOINTS.ADMIN_USERS, { params }),

  getUser: (id: string) =>
    apiClient.get<User>(API_ENDPOINTS.ADMIN_USER(id)),

  getProductsHistory: (params?: { status_filter?: string; product_type?: string }) =>
    apiClient.get<Product[]>(API_ENDPOINTS.ADMIN_PRODUCTS_HISTORY, { params }),

  getReports: () =>
    apiClient.get<Report[]>(API_ENDPOINTS.ADMIN_REPORTS),

  getReport: (id: string) =>
    apiClient.get<Report>(API_ENDPOINTS.ADMIN_REPORT(id)),

  updateReportStatus: (id: string, status: string) =>
    apiClient.patch(API_ENDPOINTS.ADMIN_REPORT_STATUS(id), { status }),

  takeReportAction: (id: string, data: AdminReportAction) =>
    apiClient.post(API_ENDPOINTS.ADMIN_REPORT_ACTION(id), data),

  getCommunityRequests: () =>
    apiClient.get<CommunityRequest[]>(API_ENDPOINTS.ADMIN_COMMUNITY_REQUESTS),

  updateCommunityRequestStatus: (id: string, status: string) =>
    apiClient.patch(API_ENDPOINTS.ADMIN_COMMUNITY_REQUEST_STATUS(id), { status }),

  getAnalytics: () =>
    apiClient.get<AdminAnalytics>(API_ENDPOINTS.ADMIN_ANALYTICS),

  reviewProduct: (id: string, data: ProductReviewPayload) =>
    apiClient.patch(API_ENDPOINTS.PRODUCT_REVIEW(id), data),
};
