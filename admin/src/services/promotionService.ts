// import { apiFetch } from '../config/api';
// import type { BundlePayload, BundleResponse, BundleType } from '@/types/promotions.type';

// export const getBundles = async (bundleType?: BundleType): Promise<BundleResponse> => {
//   const query = bundleType ? `?type=${encodeURIComponent(bundleType)}` : '';
//   return apiFetch(`/promotions/bundles${query}`, {
//     method: 'GET',
//   });
// };

// export const createBundle = async (data: BundlePayload): Promise<BundleResponse> => {
//   return apiFetch('/promotions/bundles', {
//     method: 'POST',
//     body: JSON.stringify(data),
//   });
// };

// export const updateBundle = async (bundleId: number, data: BundlePayload): Promise<BundleResponse> => {
//   return apiFetch(`/promotions/bundles/${bundleId}`, {
//     method: 'PUT',
//     body: JSON.stringify(data),
//   });
// };
