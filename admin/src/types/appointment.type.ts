
export interface CreateAppointmentServiceItem {
  service_id: number;
  price: number;
}

export interface CreateAppointmentPayload {
  customer_id: number;
  services: CreateAppointmentServiceItem[];
  mechanic_id?: number;
  schedule_date: string;
  schedule_time: string;
  status?: string;
  payment_method?: string;
  proof_image_url?: string;
}

export interface CreateAppointmentResponse {
  appointment_id: number;
  customer_id: number;
  services?: CreateAppointmentServiceItem[];
  mechanic_id?: number | null;
  schedule_date: string;
  schedule_time: string;
  status: string;
  created_at: string;
  message?: string;
  error?: string;
}



export interface AppointmentService {
  appointment_service_id: number;
  service_id: number;
  service_name: string;
  service_description?: string;
  price: number;
  service_image_url?: string;
}

export interface Appointment {
  appointment_id: number;
  customer_id?: number;
  customer_firstname?: string;
  customer_lastname?: string;
  mechanic_id?: number | null;
  mechanic_firstname?: string;
  mechanic_lastname?: string;
  schedule_date?: string;
  schedule_time?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  services: AppointmentService[];
  total_price?: number;
  // payment fields
  payment_id?: number;
  payment_method?: string;
  payment_status?: string;
  service_price?: number;
  proof_image_url?: string;
  paid_at?: string;
}

export type BookingTableRow = {
  id: number;
  customer: string;
  service: string;
  mechanic: string;
  date: string;
  scheduleDate?: string;
  amount: number;
  status: string;
};


export type UnavailableEntry = {
  start_date: string;
  end_date: string;
  reason: string | null;
};

export interface StoreUnavailableDate extends UnavailableEntry {
  id: number;
  created_at: string;
}

export interface UpdateAppointmentPayload {
  appointment_id: number;
  mechanic_id?: number | null;
  customer_id?: number;
  schedule_date?: string;
  schedule_time?: string;
  status?: string;
  payment_status?: string;
}

export interface AvailableAppointmentSlot {
  time: string;
  available: boolean;
  count: number;
  remaining: number;
}

export interface GetAvailableAppointmentsResponse {
  date: string;
  slots: AvailableAppointmentSlot[];
  error?: string;
}