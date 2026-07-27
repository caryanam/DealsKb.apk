import apiClient from './client';
import { API_ENDPOINTS } from '../constants/api';
import type {
  AuthResponse,
  LoginPayload,
  RegisterOtpPayload,
  CheckOtpPayload,
  VerifyRegistrationPayload,
  User,
} from '../types';

export const authApi = {
  login: (data: LoginPayload) =>
    apiClient.post<AuthResponse>(API_ENDPOINTS.LOGIN, data),

  sendRegistrationOtp: (data: RegisterOtpPayload) =>
    apiClient.post(API_ENDPOINTS.SEND_REGISTRATION_OTP, data),

  checkRegistrationOtp: (data: CheckOtpPayload) =>
    apiClient.post(API_ENDPOINTS.CHECK_REGISTRATION_OTP, data),

  verifyRegistrationOtp: (data: VerifyRegistrationPayload) =>
    apiClient.post<AuthResponse>(API_ENDPOINTS.VERIFY_REGISTRATION_OTP, data),

  forgotPasswordSendOtp: (email: string) =>
    apiClient.post(API_ENDPOINTS.FORGOT_PASSWORD_SEND_OTP, { email }),

  forgotPasswordVerifyOtp: (email: string, otp: string) =>
    apiClient.post(API_ENDPOINTS.FORGOT_PASSWORD_VERIFY_OTP, { email, otp }),

  forgotPasswordReset: (email: string, resetToken: string, newPassword: string) =>
    apiClient.post(API_ENDPOINTS.FORGOT_PASSWORD_RESET, { email, reset_token: resetToken, new_password: newPassword }),

  getMe: () =>
    apiClient.get<User>(API_ENDPOINTS.ME),

  logout: () =>
    apiClient.post(API_ENDPOINTS.LOGOUT),
};
