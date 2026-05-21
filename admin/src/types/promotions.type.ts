export type BundleType = 'product' | 'service' | 'mixed';

export interface BundleProductItem {
  product_id: number;
  productname: string;
  price: number | string;
  quantity: number;
  image_url?: string;
}

export interface BundleServiceItem {
  service_id: number;
  name: string;
  price: number | string;
  image_url?: string;
}

export interface BundleDeal {
  bundle_id: number;
  name: string;
  description?: string;
  bundle_type: BundleType;
  original_price: number | string;
  bundle_price: number | string;
  availability: boolean;
  created_at?: string;
  updated_at?: string;
  products?: BundleProductItem[];
  services?: BundleServiceItem[];
}

export interface BundlePayload {
  name: string;
  description?: string;
  bundle_type: BundleType;
  bundle_price: number | string;
  availability?: boolean;
  product_ids?: number[];
  service_ids?: number[];
}

export interface BundleResponse {
  message: string;
  bundles?: BundleDeal[];
  bundle?: BundleDeal;
  error?: string;
}
