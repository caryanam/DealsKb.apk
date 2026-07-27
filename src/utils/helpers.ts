import { Colors } from '../constants/theme';
import type { ProductStatus } from '../constants/config';

/**
 * Get status color from theme
 */
export const getStatusColor = (status: string): string => {
  const map: Record<string, string> = {
    pending: Colors.statusPending,
    approved: Colors.statusApproved,
    rejected: Colors.statusRejected,
    live: Colors.statusLive,
    ended: Colors.statusEnded,
    cancelled: Colors.statusCancelled,
    accepted: Colors.success,
  };
  return map[status?.toLowerCase()] || Colors.textSecondary;
};

/**
 * Get status background color (lighter)
 */
export const getStatusBgColor = (status: string): string => {
  const map: Record<string, string> = {
    pending: Colors.warningLight,
    approved: Colors.successLight,
    rejected: Colors.errorLight,
    live: Colors.infoLight,
    ended: '#F1F5F9',
    cancelled: '#F1F5F9',
    accepted: Colors.successLight,
  };
  return map[status?.toLowerCase()] || '#F1F5F9';
};

/**
 * Get category color
 */
export const getCategoryColor = (type: string): string => {
  const map: Record<string, string> = {
    car: Colors.car,
    bike: Colors.bike,
    laptop: Colors.laptop,
    mobile: Colors.mobile,
  };
  return map[type?.toLowerCase()] || Colors.primary;
};

/**
 * Extract error message from API error
 */
export const extractErrorMessage = (error: any): string => {
  if (!error) return 'Something went wrong';

  // Axios error
  if (error.response?.data) {
    const data = error.response.data;
    if (typeof data.detail === 'string') return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail.map((d: any) => d.msg || d.message || JSON.stringify(d)).join(', ');
    }
    if (typeof data.message === 'string') return data.message;
    if (typeof data === 'string') return data;
  }

  if (error.message) return error.message;
  return 'Something went wrong';
};

/**
 * Delay helper
 */
export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Check if a product type requires vehicle documents
 */
export const isVehicleType = (type: string): boolean =>
  type === 'car' || type === 'bike';

/**
 * Check if a product type requires gadget documents
 */
export const isGadgetType = (type: string): boolean =>
  type === 'laptop' || type === 'mobile';

export const normalizeRole = (
  role?: string | null
): string =>
  String(role || "").trim().toLowerCase();

export const getProductId = (product: any): string => {
  if (!product) return '';
  const productId = product.product_id ?? product.id;
  return productId != null ? String(productId) : '';
};

/**
 * Extract the notif_id from a Notification object
 */
export const getNotificationId = (notification: any): string => {
  if (!notification) return '';
  const id = notification.notif_id ?? notification.id;
  return id != null ? String(id) : '';
};

/**
 * Extract the chat_id from a Chat/Conversation object
 */
export const getChatId = (chat: any): string => {
  if (!chat) return '';
  const id = chat.conversation_id ?? chat.chat_id ?? chat.id;
  return id != null ? String(id) : '';
};

/**
 * Extract the community request ID
 */
export const getCommunityId = (community: any): string => {
  if (!community) return '';
  const id = community.community_id ?? community.request_id ?? community.id;
  return id != null ? String(id) : '';
};

/**
 * Extract the chat request ID
 */
export const getRequestId = (request: any): string => {
  if (!request) return '';
  const id = request.request_id ?? request.id ?? request._id;
  return id != null ? String(id) : '';
};

/**
 * Extract the product title/name from a request or conversation object
 */
export const getProductTitle = (item: any): string => {
  if (!item) return '';
  const title =
    item.product_title ??
    item.product_name ??
    item.title ??
    item.name ??
    item.product?.title ??
    item.product?.name ??
    item.product?.product_title ??
    item.product_details?.title ??
    item.product_details?.name ??
    null;
  return title ? String(title) : '';
};

/**
 * Extract the report ID
 */
export const getReportId = (report: any): string => {
  if (!report) return '';
  const id = report.report_id ?? report.id ?? report._id;
  return id != null ? String(id) : '';
};

