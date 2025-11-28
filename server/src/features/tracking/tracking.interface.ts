// fixed Company Location interface
export interface companyLocation {
  location_latitude: number;
  location_longitude: number;
  location_name: string;
  company_name: string;
  message?: string;
  error?: string;
}

export interface AssistanceRequest {
  customer_id: number;
  customer_lat: number;          // GPS latitude
  customer_long: number;         // GPS longitude
  problem_description?: string;  // description of the issue
  // address?: string;              // optional human-readable address
    // user_contact: string;          // phone or messenger contact
}

export interface AssistanceResponse {
  success: boolean;                 // true if request succeeded
  message: string;                  // user-friendly message
  tracking?: {
    tracking_id: number;
    customer_id: number;
    customer_lat: number;
    customer_long: number;
    mechanic_id?: number | null;
    status: string;
    problem_description?: string;
    created_at: string;
    updated_at: string;
  };
}

export interface getPaymentTrackingbyIdRequest {
  tracking_id: number;
}

export interface getPaymentTrackingbyIdResponse {
  tracking_id: number;
  customer_id: number;
  mechanic_id: number;
  amount: number;
  payment_method: string;
  status: string;
  created_at: string;
  updated_at: string;
}
