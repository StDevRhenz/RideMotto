// Socket.IO TypeScript Interfaces

export interface SocketUser {
  userId: string;
  role: "customer" | "mechanic";
  socketId: string;
  lat?: number;
  lng?: number;
  connectedAt: Date;
}

export interface UserRegisterData {
  userId: string | number;
  role: "customer" | "mechanic";
}

export interface CustomerRequestData {
  customer_id: number;
  customer_lat: number;
  customer_long: number;
  problem_description?: string;
  problem_type?: string;        // ✅
  vehicle_type?: string;        // ✅
  vehicle_unit?: string;        // ✅
  problem_image_url?: string | null;  // ✅
  customer_name?: string | null;      // ✅
  tracking_id?: number;        
}

export interface MechanicAcceptData {
  customerId: string;
  mechanicId: string | number;
  mechanicName: string;
}

export interface LocationUpdateData {
  customerId?: string | number;
  mechanicId?: string | number;
  lat: number;
  lng: number;
  role: "customer" | "mechanic";
}

export interface CancelRequestData {
  customer_id: string | number;
  tracking_id?: number | null;
}

export interface FinishJobData {
  customerId: string | number;
  mechanicId: string | number;
  trackingId?: number | null;
  paymentMethod: string;
  paymentStatus: string;
  serviceFee: string;       // ✅ dati rescueFee
  mechanicLat?: number;     // ✅ para sa haversine
  mechanicLng?: number;     // ✅
  mechanicName?: string;
  completedAt?: string;
}

export interface UpdateStatusData {
  trackingId?: number;
  customerId: string | number;
  mechanicId: string | number;
  status: "requesting" | "en route" | "arrived" | "Completed";
}

export interface SocketResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface MechanicInfo {
  mechanicId: string | number;
  mechanicName: string;
  shopName: string;
  phone: string;
  trackingId?: number;
}

export interface CustomerRequestBroadcast {
  customerId: string;
  lat: number;
  lng: number;
  problem: string;
  problemType?: string | null;
  vehicleType?: string | null;
  vehicleUnit?: string | null;
  problemImageUrl?: string | null;  // ✅
  customerName?: string | null;     // ✅
  tracking_id?: number | null; // ✅
  distance: number;
}
