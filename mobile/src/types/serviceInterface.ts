export interface Service {
  service_id?: number
  name: string
  description?: string
  price?: number
  discount_type?: 'none' | 'percentage' | 'fixed'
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

export interface IRequestCancellationRequest{
    appointment_id: number;
    customer_id: number;
    // status?: string;
}

export interface IRequestCancellationResponse{
    message?: string
    error?: string
}



//For Book Appointment
export interface ICreateAppointmentRequest{
    // appointment_id?: number;
    customer_id: number; 
    // service_id: number; removed para sa Customize Service booking
    services:{service_id: number, price: number}[];

    mechanic_id?: number;
    schedule_date: string;
    schedule_time: string;
    status?: string;
    payment_method?: string;
    proof_image_url?: string;

    // pending?: boolean; // pending, confirmed, completed, cancelled
}

export interface ICreateAppointmentResponse{
    appointment_id: number;
    customer_id: number; 
    // service_id: number;
    services:{service_id: number, price: number}[];
    mechanic_id?: number | null;
    schedule_date: string;
    schedule_time: string;
    status: string;
    created_at: string;
    error?: string;
    message?: string;
}

export interface AppointmentService{
  service_id: number;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
};


export interface IGetAppointmentUserRequest{
    customer_id: number;
}

export interface IGetAppointmentUserResponse {
    appointment_id: number;
    customer_id: number;
    // service_id: number;
    services: {service_id: number, price: number}[];
    service_name: string;
    service_description?: string;
    service_price?: number;
    service_image_url?: string;
    mechanic_id?: number | null;
    mechanic_firstname?: string;
    mechanic_lastname?: string;
    schedule_date: string;
    schedule_time: string;
    status: string;
    created_at: string;
    updated_at: string;

    // Payment info
    payment_id?: number;
    payment_amount?: number;
    payment_method?: string;
    payment_status?: string;
    paid_at?: string;
    proof_image_url?: string;
}

export interface IGetAppointmentUserResponseWrapper {
    data: IGetAppointmentUserResponse[];
    message?: string;
    error?: string;
}

export interface IRequestCancellationRequest{
    appointment_id: number;
    customer_id: number;
    // status?: string;
}

export interface IRequestCancellationResponse{
    message?: string
    error?: string
}


export interface IUpdateAppointmentRequest{
    appointment_id: number;
    mechanic_id?: number;
    customer_id?: number;
    service_id?: number;
    schedule_date?: string;
    schedule_time?: string;
    created_at?: string;
    updated_at?: string; 
    status?: string;
}


export interface IUpdateAppointmentResponse{
    appointment_id: number;
    mechanic_id?: number;
    customer_id: number;
    service_id: number;
    schedule_date: string;
    schedule_time: string;
    status: string;
    created_at: string;
    updated_at: string;
    error?: string;
    message?: string;

}


// mechanic use 

export interface IGetAllAppointmentsRequest{
    appointment_id: number;
}

export interface IAppointmentResponse {
  message: string;
  data: IGetAppointmentUserResponse[];
  error?: string;
}







export interface Appointment {
    appointment_id: number;
    customer_id: number;
    mechanic_id?: number | null;

    // Service — STRING_AGG na, hindi single service_id
    service_name: string;          // STRING_AGG(s.name, ', ')
    service_description?: string;  // ← pwede tanggalin na, wala sa SQL
    service_price?: number;        // ← pwede tanggalin na, wala sa SQL
    service_image_url?: string;    // ← pwede tanggalin na, wala sa SQL
    service_id?: number;           // ← optional na lang, hindi na reliable (multiple services)

    // Customer info
    customer_firstname?: string;
    customer_lastname?: string;

    // Mechanic info
    mechanic_firstname?: string;
    mechanic_lastname?: string;

    // Schedule
    schedule_date: string;
    schedule_time: string;
    status: string;

    created_at: string;
    updated_at: string;
}

export interface IGetAllAppointmentsResponse {
    appointment?: Appointment[];
    message?: string;
    error?: string;
}


export interface ITimeSlotAvailability {
  time: string;
  available: boolean;
  count: number;
  remaining: number;
}
 
export interface IGetAvailableSlotsResponse {
  date: string;
  slots: ITimeSlotAvailability[];
  error?: string;
}

export interface IUnavailableDate {
  id: number;
  start_date: string;
  end_date: string;
  reason: string | null;
  created_at: string;
}