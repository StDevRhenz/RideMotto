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
  customer_lat: number;
  customer_long: number;
  problem_description?: string;
  problem_type?: string;
  vehicle_type?: string;
  vehicle_unit?: string;
  problem_image_url?: string;
}

export interface AssistanceResponse {
  success: boolean;
  message: string;
  tracking?: {
    tracking_id: number;
    customer_id: number;
    customer_lat: number;
    customer_long: number;
    mechanic_id: number | null;
    status: string;
    problem_description: string;
    problem_type: string | null;       // ✅
    vehicle_type: string | null;       // ✅
    vehicle_unit: string | null;       // ✅
    problem_image_url: string | null;  // ✅
    created_at: Date;
    updated_at: Date;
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

// =========================
// Rescue (Completed Tracking) History Interfaces
// =========================
export interface RescueHistoryRecord {
  tracking_id: number;
  customer_id: number;
  mechanic_id: number | null;
  problem_description: string | null;
  problem_type: string | null;         // ✅
  vehicle_type: string | null;         // ✅
  vehicle_unit: string | null;         // ✅
  problem_image_url: string | null;    // ✅
  status: string;
  created_at: string;
  updated_at: string;
  rescue_fee: number | null;
  payment_status: string | null;
  payment_method: string | null;
  paid_at: string | null;
  mechanic_firstname: string | null;
  mechanic_lastname: string | null;
  mechanic_phone: string | null;
  mechanic_specialty: string | null;
}

export interface GetRescueHistoryRequest {
  customer_id: number;
}

export interface GetRescueHistoryResponse {
  message: string;
  data: RescueHistoryRecord[];
  error?: string;
  success?: boolean;
}
