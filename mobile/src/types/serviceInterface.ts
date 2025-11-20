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
    service_id: number;
    mechanic_id?: number;
    scheduled_date: string;
    status?: string;

    // pending?: boolean; // pending, confirmed, completed, cancelled
}

export interface ICreateAppointmentResponse{
    appointment_id: number;
    customer_id: number; 
    service_id: number;
    mechanic_id?: number | null;
    scheduled_date: string;
    status: string;
    created_at: string;
    error?: string;
    message?: string;
}

export interface IGetAppointmentUserRequest{
    customer_id: number;
}

export interface IGetAppointmentUserResponse {
    appointment_id: number;
    customer_id: number;
    service_id: number;
    service_name: string;
    service_description?: string;
    service_price?: number;
    service_image_url?: string;
    mechanic_id?: number | null;
    mechanic_firstname?: string;
    mechanic_lastname?: string;
    schedule_date: string;
    status: string;
    created_at: string;
    updated_at: string;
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
    created_at?: string;
    updated_at?: string; 
    status?: string;
}


export interface IUpdateAppointmentResponse{
    appointment_id: number;
    mechanic_id?: number;
    customer_id: number;
    service_id: number;
    scheduled_date: string;
    status: string;
    created_at: string;
    updated_at: string;
    error?: string;
    message?: string;

}




