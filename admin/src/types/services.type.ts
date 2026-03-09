export interface Service {
  service_id?: number;
  name: string;
  description?: string;
  price?: number | string;
  availability?: boolean;
  image_url?: string;
  created_at?: string;
}

export interface ISelectServiceResponse {
  message: string;
  services?: Service[];
  mechanics?: any[];
  error?: string;
}
