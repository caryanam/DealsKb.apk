import apiClient from './client';
import { API_ENDPOINTS } from '../constants/api';
import type { ProfileUpdatePayload, Bid, Product } from '../types';

export const usersApi = {
  updateProfile: (data: ProfileUpdatePayload) =>
    apiClient.put(API_ENDPOINTS.USER_PROFILE, data),

  getMyBids: () =>
    apiClient.get<Bid[]>(API_ENDPOINTS.USER_MY_BIDS),

  getMyWins: () =>
    apiClient.get<Product[]>(API_ENDPOINTS.USER_MY_WINS),
};
