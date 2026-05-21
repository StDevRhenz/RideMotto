import type { User } from './user.types';

export type DiscountType = 'none' | 'percentage' | 'fixed';

export interface Service {
  service_id?: number;
  name: string;
  description?: string;
  price?: number | string;
  discount_type?: DiscountType;
  discount_value?: number | string;
  availability?: boolean;
  image_url?: string;
  created_at?: string;
}

export interface ISelectServiceResponse {
  message: string;
  services?: Service[];
  mechanics?: User[];
  error?: string;
}
