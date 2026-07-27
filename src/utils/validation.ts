import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  mobile_number: z.string().regex(/^[6-9]\d{9}$/, 'Enter valid 10-digit Indian mobile number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['Buyer', 'Seller', 'Dealer']),
});

export const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d+$/, 'OTP must be numeric'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email'),
});

export const resetPasswordSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Enter a valid email').optional(),
  mobile_number: z.string().regex(/^[6-9]\d{9}$/, 'Enter valid 10-digit Indian mobile number').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
});

export const productSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  product_type: z.enum(['car', 'bike', 'laptop', 'mobile']),
  brand: z.string().min(1, 'Brand is required'),
  model: z.string().min(1, 'Model is required'),
  condition: z.string().min(1, 'Condition is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  product_price: z.number().positive('Price must be positive'),
  expected_price: z.number().positive('Expected price must be positive'),
});

export const bidSchema = z.object({
  amount: z.number().positive('Bid amount must be positive'),
});

export const communityRequestSchema = z.object({
  product_type: z.enum(['car', 'bike', 'laptop', 'mobile']),
  brand: z.string().min(1, 'Brand is required'),
  model: z.string().min(1, 'Model is required'),
  budget_min: z.number().positive('Minimum budget must be positive'),
  budget_max: z.number().positive('Maximum budget must be positive'),
  condition_preference: z.string().min(1, 'Condition preference is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
}).refine((data) => data.budget_max >= data.budget_min, {
  message: 'Maximum budget must be ≥ minimum budget',
  path: ['budget_max'],
});

export const reportSchema = z.object({
  report_type: z.string().min(1, 'Report type is required'),
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type OtpFormData = z.infer<typeof otpSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type ProductFormData = z.infer<typeof productSchema>;
export type BidFormData = z.infer<typeof bidSchema>;
export type CommunityRequestFormData = z.infer<typeof communityRequestSchema>;
export type ReportFormData = z.infer<typeof reportSchema>;
