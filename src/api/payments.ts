import apiClient from './client';
import { API_ENDPOINTS } from '../constants/api';
import type {
  PaymentConfig,
  PaymentPlan,
  CCAvenuePaymentCreatePayload,
  CCAvenuePaymentCreateOut,
  PaymentStatusOut,
  PaymentTransaction,
} from '../types';

export const paymentsApi = {
  getConfig: () =>
    apiClient.get<PaymentConfig>(API_ENDPOINTS.PAYMENTS_CONFIG),

  getPlans: () =>
    apiClient.get<PaymentPlan[]>(API_ENDPOINTS.PAYMENTS_PLANS),

  getMyPlans: () =>
    apiClient.get<PaymentPlan[]>(API_ENDPOINTS.PAYMENTS_MY_PLANS),

  createCCAvenuePayment: (payload: CCAvenuePaymentCreatePayload) =>
    apiClient.post<CCAvenuePaymentCreateOut>(API_ENDPOINTS.PAYMENTS_CCAVENUE_CREATE, payload),

  getPaymentStatus: (orderId: string) =>
    apiClient.get<PaymentStatusOut>(API_ENDPOINTS.PAYMENTS_STATUS(orderId)),

  getMyPayments: () =>
    apiClient.get<PaymentTransaction[]>(API_ENDPOINTS.PAYMENTS_MY),
};

