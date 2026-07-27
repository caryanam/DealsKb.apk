export const APP_NAME = 'DealsKB';

export const PRODUCT_TYPES = ['car', 'bike', 'laptop', 'mobile'] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const ROLES = ['Buyer', 'Seller', 'Dealer', 'Admin'] as const;
export type UserRole = (typeof ROLES)[number];

export const PRODUCT_STATUSES = ['pending', 'approved', 'rejected', 'live', 'ended', 'cancelled'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const REPORT_TYPES = [
  'suspicious_auction',
  'fake_listing',
  'fake_bid',
  'shill_bidding',
  'wrong_product_details',
  'fake_documents',
  'abusive_user',
  'payment_contact_fraud',
  'chat_abuse',
  'fraud_attempt',
  'spam',
  'seller_buyer_dispute',
  'other',
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

export const CHAT_ACTIONS = ['accepted', 'rejected'] as const;
export type ChatAction = (typeof CHAT_ACTIONS)[number];

export const MAX_PHOTOS = 8;

export const CATEGORY_ICONS: Record<ProductType, string> = {
  car: 'car-sport',
  bike: 'bicycle',
  laptop: 'laptop',
  mobile: 'phone-portrait',
};

export const CATEGORY_LABELS: Record<ProductType, string> = {
  car: 'Cars',
  bike: 'Bikes',
  laptop: 'Laptops',
  mobile: 'Mobiles',
};

export const STATUS_LABELS: Record<ProductStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  live: 'Live',
  ended: 'Ended',
  cancelled: 'Cancelled',
};

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  suspicious_auction: 'Suspicious Auction',
  fake_listing: 'Fake Listing',
  fake_bid: 'Fake Bid',
  shill_bidding: 'Shill Bidding',
  wrong_product_details: 'Wrong Product Details',
  fake_documents: 'Fake Documents',
  abusive_user: 'Abusive User',
  payment_contact_fraud: 'Payment/Contact Fraud',
  chat_abuse: 'Chat Abuse',
  fraud_attempt: 'Fraud Attempt',
  spam: 'Spam',
  seller_buyer_dispute: 'Seller-Buyer Dispute',
  other: 'Other',
};

export const BUYER_PLANS = [
  'buyer_mobile_24h',
  'buyer_laptop_24h',
  'buyer_car_24h',
  'buyer_bike_24h',
] as const;

export const SELLER_PLANS = [
  'seller_listing_car',
  'seller_listing_mobile',
  'seller_listing_bike',
  'seller_listing_laptop',
] as const;

export const DEALER_PLANS = [
  'dealer_monthly',
  'dealer_car_monthly',
] as const;

export const STORAGE_KEYS = {
  TOKEN: 'dealskb_auth_token',
  USER: 'dealskb_user',
  ONBOARDED: 'dealskb_onboarded',
} as const;
