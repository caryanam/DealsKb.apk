


import apiClient from './client';

import {
  API_ENDPOINTS,
} from '../constants/api';

import type {
  Product,
  CreateProductPayload,
  ProductReviewPayload,
  ProductFilters,
  Bid,
} from '../types';

const getFileName = (
  uri: string,
  fallbackName: string
): string => {
  const cleanUri =
    uri.split('?')[0];

  const fileName =
    cleanUri
      .split('/')
      .pop();

  return fileName ||
    fallbackName;
};

const getMimeType = (
  uri: string,
  fallbackType =
    'application/octet-stream'
): string => {
  const cleanUri =
    uri.split('?')[0];

  const extension =
    cleanUri
      .split('.')
      .pop()
      ?.toLowerCase();

  switch (extension) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';

    case 'png':
      return 'image/png';

    case 'webp':
      return 'image/webp';

    case 'heic':
      return 'image/heic';

    case 'pdf':
      return 'application/pdf';

    case 'mp4':
      return 'video/mp4';

    case 'mov':
      return 'video/quicktime';

    case 'avi':
      return 'video/x-msvideo';

    default:
      return fallbackType;
  }
};

const appendFile = (
  formData: FormData,
  fieldName: string,
  uri: string | undefined | null,
  fallbackName: string,
  fallbackType?: string
) => {
  if (!uri) {
    return;
  }

  /*
   * Already-uploaded remote URL:
   * backend accepts a text value for
   * existing media URLs.
   */
  if (
    uri.startsWith('http://') ||
    uri.startsWith('https://')
  ) {
    formData.append(
      fieldName,
      uri
    );

    return;
  }

  formData.append(
    fieldName,
    {
      uri,
      name: getFileName(
        uri,
        fallbackName
      ),
      type: getMimeType(
        uri,
        fallbackType
      ),
    } as any
  );
};

const buildProductFormData = (
  data: CreateProductPayload
): FormData => {
  const formData =
    new FormData();

  formData.append(
    'title',
    String(data.title || '')
  );

  formData.append(
    'product_type',
    String(
      data.product_type || ''
    )
  );

  formData.append(
    'brand',
    String(data.brand || '')
  );

  formData.append(
    'model',
    String(data.model || '')
  );

  formData.append(
    'condition',
    String(
      data.condition || ''
    )
  );

  formData.append(
    'description',
    String(
      data.description || ''
    )
  );

  formData.append(
    'product_price',
    String(
      Number(
        data.product_price || 0
      )
    )
  );

  formData.append(
    'expected_price',
    String(
      Number(
        data.expected_price || 0
      )
    )
  );

  formData.append(
    'specifications',
    JSON.stringify(
      data.specifications || {}
    )
  );

  /*
   * Existing document URLs and
   * document metadata can also be
   * passed through this field.
   */
  formData.append(
    'documents',
    JSON.stringify({})
  );

  if (
    Array.isArray(data.photos)
  ) {
    data.photos.forEach(
      (uri, index) => {
        appendFile(
          formData,
          'photos',
          uri,
          `product_photo_${
            index + 1
          }.jpg`,
          'image/jpeg'
        );
      }
    );
  }

  appendFile(
    formData,
    'video',
    data.video,
    'product_video.mp4',
    'video/mp4'
  );

  appendFile(
    formData,
    'rc_copy',
    data.documents?.rc_copy,
    'rc_copy.pdf',
    'application/pdf'
  );

  appendFile(
    formData,
    'insurance_copy',
    data.documents
      ?.insurance_copy,
    'insurance_copy.pdf',
    'application/pdf'
  );

  appendFile(
    formData,
    'aadhaar_card',
    data.documents
      ?.aadhaar_card,
    'aadhaar_card.pdf',
    'application/pdf'
  );

  appendFile(
    formData,
    'pan_card',
    data.documents
      ?.pan_card,
    'pan_card.pdf',
    'application/pdf'
  );

  return formData;
};

export const productsApi = {
  getPublicProducts: (
    params?: ProductFilters
  ) =>
    apiClient.get<Product[]>(
      API_ENDPOINTS
        .PUBLIC_PRODUCTS,
      {
        params,
      }
    ),

  getPublicProduct: (
    productId: string
  ) =>
    apiClient.get<Product>(
      API_ENDPOINTS
        .PUBLIC_PRODUCT(
          productId
        )
    ),

  getPublicBids: (
    productId: string
  ) =>
    apiClient.get<Bid[]>(
      API_ENDPOINTS
        .PUBLIC_PRODUCT_BIDS(
          productId
        )
    ),

  getMyProducts: (
    params?: ProductFilters
  ) =>
    apiClient.get<Product[]>(
      API_ENDPOINTS.PRODUCTS,
      {
        params,
      }
    ),

  createProduct: (
    data: CreateProductPayload
  ) => {
    const formData =
      buildProductFormData(data);

    return apiClient.post<Product>(
      API_ENDPOINTS.PRODUCTS,
      formData,
      {
        timeout: 120000,

        /*
         * Do not manually include a
         * multipart boundary.
         * React Native/Axios will add it.
         */
        headers: {
          Accept:
            'application/json',
          'Content-Type':
            'multipart/form-data',
        },
      }
    );
  },

  getProduct: (
    productId: string
  ) =>
    apiClient.get<Product>(
      API_ENDPOINTS.PRODUCT(
        productId
      )
    ),

  updateProduct: (
    productId: string,
    data:
      Partial<CreateProductPayload>
  ) =>
    apiClient.patch<Product>(
      API_ENDPOINTS.PRODUCT(
        productId
      ),
      data
    ),

  getSellerContact: (
    productId: string
  ) =>
    apiClient.get(
      API_ENDPOINTS
        .PRODUCT_SELLER_CONTACT(
          productId
        )
    ),

  getWinnerContact: (
    productId: string
  ) =>
    apiClient.get(
      API_ENDPOINTS
        .PRODUCT_WINNER_CONTACT(
          productId
        )
    ),

  reviewProduct: (
    productId: string,
    data:
      ProductReviewPayload
  ) =>
    apiClient.patch(
      API_ENDPOINTS
        .PRODUCT_REVIEW(
          productId
        ),
      data
    ),

  startAuction: (
    productId: string
  ) =>
    apiClient.post(
      API_ENDPOINTS
        .PRODUCT_START_AUCTION(
          productId
        )
    ),

  placeBid: (
    productId: string,
    amount: number
  ) =>
    apiClient.post(
      API_ENDPOINTS
        .PRODUCT_BID(
          productId
        ),
      {
        amount,
      }
    ),

  getBids: (
    productId: string
  ) =>
    apiClient.get<Bid[]>(
      API_ENDPOINTS
        .PRODUCT_BIDS(
          productId
        )
    ),
};