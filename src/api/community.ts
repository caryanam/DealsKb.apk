import apiClient from './client';
import { API_ENDPOINTS } from '../constants/api';
import type { CommunityRequest, CreateCommunityRequestPayload } from '../types';

export const communityApi = {
  create: (data: CreateCommunityRequestPayload) =>
    apiClient.post<CommunityRequest>(API_ENDPOINTS.COMMUNITY_REQUESTS, data),

  getAll: () =>
    apiClient.get<CommunityRequest[]>(API_ENDPOINTS.COMMUNITY_REQUESTS),

  getMy: () =>
    apiClient.get<CommunityRequest[]>(API_ENDPOINTS.COMMUNITY_MY_REQUESTS),

  getOne: (id: string) =>
    apiClient.get<CommunityRequest>(API_ENDPOINTS.COMMUNITY_REQUEST(id)),

  join: (id: string) =>
    apiClient.post(API_ENDPOINTS.COMMUNITY_REQUEST_JOIN(id)),

  leave: (id: string) =>
    apiClient.delete(API_ENDPOINTS.COMMUNITY_REQUEST_LEAVE(id)),

  deleteRequest: (id: string) =>
    apiClient.delete(API_ENDPOINTS.COMMUNITY_REQUEST(id)),
};
