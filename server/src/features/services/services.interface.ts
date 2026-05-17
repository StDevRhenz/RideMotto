export type DiscountType = "none" | "percentage" | "fixed";

export interface Service {
  service_id?: number
  name: string
  description?: string
  price?: number
  discount_type?: DiscountType
  discount_value?: number
  availability?: boolean
  image_url?: string
  created_at?: string
}

export interface IAddServiceRequest {
  message?: string;
  user_id?: string;
  role?: string;
  name: string;
  description: string;
  price: number;
  discount_type?: DiscountType;
  discount_value?: number;
  availability?: boolean;
  image_url: string;
  error?: string;
  created_at?: string;
}

export interface IAddServiceResponse {
  name: string;
  description: string;
  price: number;
  discount_type?: DiscountType;
  discount_value?: number;
  image_url: string;
  created_at?: string;
  message: string;
  service: Service;
  error?: string;
}

// export interface ISelectProductRequest{

export interface IUser {
    user_id: number;
    name: string;
    password: string;
    email: string;
    role: 'customer' | 'mechanic' | 'admin' | 'staff';
    image_url?: string;
    phone?: string;
    address?: string;
    otp?: string;
    otp_expiry?: Date;
}

export interface ISelectServiceResponse {
    message: string;
    services?: Service[];
    mechanics?: IMechanic[];
    error?: string;
}

export interface IMechanic {
    mechanic_id: number;
    user_id: number; 
    firstname: string;
    lastname: string;
    email: string;
    role: 'mechanic';
    image_url?: string;
    specialty?: string;
}
