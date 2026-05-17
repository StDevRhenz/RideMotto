export type DiscountType = 'none' | 'percentage' | 'fixed';

export interface IProduct {
  product_id: number;
  productname: string;
  description: string;
  price: number | string;
  discount_type?: DiscountType;
  discount_value?: number | string;
  availability: boolean;
  category: string;
  quantity?: number;
  image_url?: string;
  created_at?: string | Date;
  updated_at?: string | Date;
}

export interface ISelectProductResponse {
  message: string;
  products?: IProduct[];
  error?: string;
}
