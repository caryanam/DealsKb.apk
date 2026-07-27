// ============ User ============
export interface User {
  id: string;
  name: string;
  email: string;
  mobile_number?: string;
  role: 'Buyer' | 'Seller' | 'Dealer' | 'Admin';
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
  mobile_number?: string;
}

export interface RegisterOtpPayload {
  email: string;
  name: string;
  role: string;
  mobile_number?: string;
  password?: string;
}

export interface CheckOtpPayload {
  email: string;
  otp: string;
}

export interface VerifyRegistrationPayload {
  email: string;
  mobile_number: string;
  password: string;
  name: string;
  role: string;
  otp: string;
}

export interface ProfileUpdatePayload {
  name?: string;
  email?: string;
  mobile_number?: string;
  password?: string;
}

// ============ Product ============
export interface ProductSpecifications {
  ownership?: string;
  accidental?: string;
  ram?: string;
  storage?: string;
  [key: string]: any;
}

export interface ProductDocuments {
  rc_copy?: string;
  insurance_copy?: string;
  aadhaar_card?: string;
  pan_card?: string;
  [key: string]: any;
}

export interface Product {
  product_id: string;
  title: string;
  product_type: 'car' | 'bike' | 'laptop' | 'mobile';
  brand: string;
  model: string;
  condition: string;
  description: string;
  product_price: number;
  expected_price: number;
  photos: string[];
  video?: string;
  specifications: ProductSpecifications;
  documents: ProductDocuments;
  status: 'pending' | 'approved' | 'rejected' | 'live' | 'ended' | 'cancelled';
  seller_id?: string;
  seller_name?: string;
  winner_id?: string;
  winner_name?: string;
  reject_reason?: string;
  current_bid?: number;
  bid_count?: number;
  auction_start_time?: string;
  auction_end_time?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface CreateProductPayload {
  title: string;
  product_type: string;
  brand: string;
  model: string;
  condition: string;
  description: string;
  product_price: number;
  expected_price: number;
  photos: string[];
  video: string;
  specifications: ProductSpecifications;
  documents: ProductDocuments;
}

export interface ProductReviewPayload {
  status: 'approved' | 'rejected';
  reject_reason?: string;
}

export interface ProductFilters {
  status_filter?: string;
  product_type?: string;
  seller_id?: string;
  winner_id?: string;
  search?: string;
  page?: number;
  limit?: number;
  mine?: boolean;
}

// ============ Bid ============
export interface Bid {
  bid_id: string;
  product_id: string;
  user_id: string;
  amount: number;
  user_name?: string;
  product_title?: string;
  product_type?: string;
  created_at?: string;
  [key: string]: any;
}

export interface PlaceBidPayload {
  amount: number;
}

// ============ Payment ============
export interface PaymentPlan {
  id?: string;
  plan_id?: string;
  name?: string;
  plan_name?: string;
  plan_type?: string;
  payment_type?: string;
  price?: number;
  amount?: number | string;
  duration?: string;
  duration_days?: number;
  product_type?: string;
  description?: string;
  features?: string[];
  [key: string]: any;
}

export interface PaymentConfig {
  enabled: boolean;
  gateway?: string;
  mode?: string;
  currency?: string;
  supported_payment_types?: string[];
  [key: string]: any;
}

export interface CCAvenuePaymentCreatePayload {
  payment_type: 'SELLER_LISTING' | 'BUYER_PASS' | 'DEALER_PLAN' | string;
  listing_id?: string;
  plan_id?: string;
  subscription_plan_id?: string;
}

export interface CCAvenuePaymentCreateOut {
  order_id: string;
  gateway_url: string;
  enc_request: string;
  access_code: string;
  merchant_id?: string;
}

export interface PaymentStatusOut {
  order_id: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED' | 'ABORTED' | 'INVALID' | string;
  amount: string;
  currency: string;
  payment_type?: string;
  tracking_id?: string;
  completed_at?: string;
}

export interface PaymentTransaction {
  id: string;
  user_id: string;
  plan_id?: string;
  amount: number;
  status: 'created' | 'paid' | 'failed' | 'pending' | string;
  // Cashfree fields
  cashfree_order_id?: string;
  cashfree_payment_id?: string;
  cashfree_order_status?: string;
  transaction_id?: string;
  payment_method?: string;
  bank_reference?: string;
  plan_name?: string;
  paid_at?: string;
  created_at?: string;
  [key: string]: any;
}

export interface Notification {
  notif_id?: string;
  id?: string | number;

  user_id?: string;
  product_id?: string | null;

  title: string;

  message?: string;
  body?: string;

  is_read?: boolean;
  read?: boolean;

  type?: string;

  data?: Record<string, any>;

  created_at?: string;
  read_at?: string | null;

  [key: string]: any;
}

// ============ Community ============
export interface CommunityRequest {
  id: string;
  user_id: string;
  user_name?: string;
  product_type: string;
  brand: string;
  model: string;
  budget_min: number;
  budget_max: number;
  condition_preference: string;
  description: string;
  status?: string;
  participants?: string[];
  participant_count?: number;
  created_at?: string;
  [key: string]: any;
}

export interface CreateCommunityRequestPayload {
  product_type: string;
  brand: string;
  model: string;
  budget_min: number;
  budget_max: number;
  condition_preference: string;
  description: string;
}

// ============ Chat ============
export interface ChatRequest {
  id: string;
  product_id: string;
  buyer_id: string;
  seller_id: string;
  status: string;
  buyer_name?: string;
  seller_name?: string;
  product_title?: string;
  created_at?: string;
  [key: string]: any;
}

export interface ChatConversation {
  id: string;
  product_id?: string;
  participants?: string[];
  other_user_name?: string;
  product_title?: string;
  last_message?: string;
  last_message_at?: string;
  unread_count?: number;
  created_at?: string;
  [key: string]: any;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name?: string;
  message: string;
  is_read?: boolean;
  read_at?: string;
  read?: boolean;
  seen?: boolean;
  delivered?: boolean;
  status?: 'sent' | 'delivered' | 'read' | string;
  created_at?: string;
  [key: string]: any;
}

export interface SendMessagePayload {
  message: string;
}

export interface ChatRequestCreatePayload {
  product_id: string;
}

export interface ChatRequestRespondPayload {
  action: 'accepted' | 'rejected' | 'accept' | 'reject';
}

// ============ Report ============
export interface Report {
  id: string;
  product_id?: string;
  reported_user_id?: string;
  reporter_id?: string;
  reporter_name?: string;
  report_type: string;
  reason: string;
  evidence: string[];
  status?: string;
  admin_notes?: string;
  action_taken?: string;
  created_at?: string;
  [key: string]: any;
}

export interface CreateReportPayload {
  product_id?: string;
  reported_user_id?: string;
  report_type: string;
  reason: string;
  evidence?: string[];
}

// ============ Admin ============
export interface AdminAnalytics {
  total_users?: number;
  total_products?: number;
  total_bids?: number;
  total_revenue?: number;
  active_auctions?: number;
  pending_products?: number;
  pending_reports?: number;
  [key: string]: any;
}

export interface AdminReportAction {
  action: string;
  notes?: string;
}

// ============ WebSocket Events ============
export interface WsStateEvent {
  type: 'state';
  data: {
    product_id: string;
    status: string;
    current_bid?: number;
    bids: Bid[];
    time_remaining?: number;
    [key: string]: any;
  };
}

export interface WsTimerEvent {
  type: 'timer_tick';
  data: {
    time_remaining: number;
    [key: string]: any;
  };
}

export interface WsNewBidEvent {
  type: 'new_bid';
  data: Bid;
}

export interface WsAuctionEndedEvent {
  type: 'auction_ended';
  data: {
    product_id: string;
    winner_id?: string;
    winning_bid?: number;
    [key: string]: any;
  };
}

export type WsEvent = WsStateEvent | WsTimerEvent | WsNewBidEvent | WsAuctionEndedEvent | { type: string; data: any };

// ============ API Response Wrappers ============
export interface ApiError {
  detail: string | { msg: string }[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total?: number;
  page?: number;
  limit?: number;
  [key: string]: any;
}
