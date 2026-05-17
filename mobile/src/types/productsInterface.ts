// products.interface.ts
export type DiscountType = 'none' | 'percentage' | 'fixed';

export interface IProduct {
  product_id: number;
  productname: string;
  description: string;
  price: number;
    discount_type?: DiscountType;
    discount_value?: number;
  availability: boolean;
  category: string;
    quantity?: number;
  image_url?: string;
  created_at: Date;
  updated_at: Date;
}


export interface ICreateProductRequest {
    productname: string;
    description: string;
    price: number;
    availability: boolean;
    category?: string;
    image_url?: string;
    discount_type?: DiscountType;
    discount_value?: number;
    created_at?: Date;
    quantity?: number;
}

export interface ICreateProductResponse {
    message: string;
    product?: IProduct;
    error?: string;
}

export interface IUpdateProductRequest {
    user_id: number;
    product_id: number;
    productname?: string;
    description?: string;
    price?: number;
    discount_type?: DiscountType;
    discount_value?: number;
    quantity?: number;
    availability?: boolean;
    category?: string;
    updated_at?: Date;
    created_at?: Date;
    image_url?: string;
    updated_by?: number;
}

export interface IUpdateProductResponse {
    message: string;
    product?: IProduct;
    error?: string;
}

export interface IDeleteProductRequest {
    product_id: number;
}

export interface IDeleteProductResponse {
    message: string;
    product?: IProduct;
    error?: string;
}
export interface ISelectProductRequest { //eto ung pwede ifilter sa select
    product_id?: number;
    category?: string;
    availability?: boolean;
    price?: number;
    productname?: string;
}

export interface ISelectProductResponse {
    message: string;
    products?: IProduct[];
    error?: string;
}

export interface ISearchProductByNameRequest {
    productname: string;
}

export interface ISearchProductByNameResponse {
    message: string;
    products?: IProduct[];
    error?: string;
}

export interface IFilterProductsRequest {
    category?: string;
    availability?: boolean;
    minPrice?: number;
    maxPrice?: number;
}

export interface IFilterProductsResponse {
    message: string;
    products?: IProduct[];
    error?: string;
}

export interface IFilterProductsRequest {
    category?: string;
    availability?: boolean;
    minPrice?: number;
    maxPrice?: number;
}

export interface IFilterProductsResponse {
    message: string;
    products?: IProduct[];
    error?: string;
}