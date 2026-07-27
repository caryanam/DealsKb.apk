import apiClient from './client';
import { API_ENDPOINTS } from '../constants/api';
import type { Report, CreateReportPayload } from '../types';

export const reportsApi = {
  create: (data: CreateReportPayload) =>
    apiClient.post<Report>(API_ENDPOINTS.REPORTS, data),

  getMy: () =>
    apiClient.get<Report[]>(API_ENDPOINTS.REPORTS_MY),
};
