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

export interface Service {
  service_id?: number
  name: string
  description?: string
  price?: number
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
  image_url: string;
  error?: string;
  created_at?: string;
}

export interface IAddServiceResponse {
  name: string;
  description: string;
  price: number;
  image_url: string;
  created_at?: string;
  message: string;
  service: Service;
  error?: string;
}

// export interface ISelectProductRequest{

// }
export interface ISelectServiceResponse {
  message: string;
  services?: Service[];
  error?: string;
}