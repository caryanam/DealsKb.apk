export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  "https://backend.dealskb.com/api";

export const WS_BASE_URL =
  process.env.EXPO_PUBLIC_WS_URL ||
  "wss://backend.dealskb.com/api/ws/auction";

export const getAuctionWsUrl = (productId: string): string =>
  `${WS_BASE_URL}/${productId}`;

export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  SEND_REGISTRATION_OTP: '/auth/send-registration-otp',
  CHECK_REGISTRATION_OTP: '/auth/check-registration-otp',
  VERIFY_REGISTRATION_OTP: '/auth/verify-registration-otp',
  FORGOT_PASSWORD_SEND_OTP: '/auth/forgot-password/send-otp',
  FORGOT_PASSWORD_VERIFY_OTP: '/auth/forgot-password/verify-otp',
  FORGOT_PASSWORD_RESET: '/auth/forgot-password/reset',
  ME: '/auth/me',
  LOGOUT: '/auth/logout',

  // Products
  PUBLIC_PRODUCTS: '/products/public',
  PUBLIC_PRODUCT: (id: string) => `/products/public/${id}`,
  PUBLIC_PRODUCT_BIDS: (id: string) => `/products/public/${id}/bids`,
  PRODUCTS: '/products',
  PRODUCT: (id: string) => `/products/${id}`,
  PRODUCT_REVIEW: (id: string) => `/products/${id}/review`,
  PRODUCT_START_AUCTION: (id: string) => `/products/${id}/start-auction`,
  PRODUCT_BID: (id: string) => `/products/${id}/bid`,
  PRODUCT_BIDS: (id: string) => `/products/${id}/bids`,
  PRODUCT_SELLER_CONTACT: (id: string) => `/products/${id}/seller-contact`,
  PRODUCT_WINNER_CONTACT: (id: string) => `/products/${id}/winner-contact`,

  // Payments
  PAYMENTS_CONFIG: '/payments/config',
  PAYMENTS_PLANS: '/payments/plans',
  PAYMENTS_MY_PLANS: '/payments/plans/my',
  PAYMENTS_CCAVENUE_CREATE: '/payments/ccavenue/create',
  PAYMENTS_STATUS: (orderId: string) => `/payments/${orderId}/status`,
  PAYMENTS_CREATE_ORDER: '/payments/create-order',
  PAYMENTS_CREATE_PLAN_ORDER: '/payments/create-plan-order',
  PAYMENTS_VERIFY: '/payments/verify',
  PAYMENTS_VERIFY_PLAN: '/payments/verify-plan-payment',
  PAYMENTS_MARK_FAILED: '/payments/mark-failed',
  PAYMENTS_MY: '/payments/my',

  // Users
  USER_PROFILE: '/users/profile',
  USER_MY_BIDS: '/users/me/bids',
  USER_MY_WINS: '/users/me/wins',

  // Notifications
  NOTIFICATIONS: '/notifications',
  NOTIFICATION_READ: (id: string) => `/notifications/${id}/read`,
  NOTIFICATION_UNREAD: (id: string) => `/notifications/${id}/unread`,
  NOTIFICATIONS_CLEAR: '/notifications/clear',
  NOTIFICATION_DELETE: (id: string) => `/notifications/${id}`,

  // Community
  COMMUNITY_REQUESTS: '/community-requests',
  COMMUNITY_MY_REQUESTS: '/community-requests/my',
  COMMUNITY_REQUEST: (id: string) => `/community-requests/${id}`,
  COMMUNITY_REQUEST_JOIN: (id: string) => `/community-requests/${id}/join`,
  COMMUNITY_REQUEST_LEAVE: (id: string) => `/community-requests/${id}/leave`,

  // Chat
  CHAT_REQUESTS_CREATE: '/chat-requests',
  CHAT_REQUESTS_BUYER: '/chat-requests/buyer',
  CHAT_REQUESTS_SELLER: '/chat-requests/seller',
  CHAT_REQUEST_RESPOND: (id: string) => `/chat-requests/${id}/respond`,
  CHATS: '/chats',
  CHAT_BY_PRODUCT: (productId: string) => `/chats/products/${productId}`,
  CHAT: (requestId: string) => `/chats/${requestId}`,
  CHAT_MESSAGES: (conversationId: string) => `/chats/${conversationId}/messages`,
  CHAT_READ: (conversationId: string) => `/chats/${conversationId}/read`,

  // Reports
  REPORTS: '/reports',
  REPORTS_MY: '/reports/my',

  // Admin
  ADMIN_USERS: '/admin/users',
  ADMIN_USER: (id: string) => `/admin/users/${id}`,
  ADMIN_PRODUCTS_HISTORY: '/admin/products/history',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_REPORT: (id: string) => `/admin/reports/${id}`,
  ADMIN_REPORT_STATUS: (id: string) => `/admin/reports/${id}/status`,
  ADMIN_REPORT_ACTION: (id: string) => `/admin/reports/${id}/action`,
  ADMIN_COMMUNITY_REQUESTS: '/admin/community-requests',
  ADMIN_COMMUNITY_REQUEST_STATUS: (id: string) => `/admin/community-requests/${id}/status`,
  ADMIN_ANALYTICS: '/admin/analytics',
} as const;
