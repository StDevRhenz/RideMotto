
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

export interface IGetAllAppointmentsRequest{
    appointment_id: number;
}

export interface IAppointmentResponse {
  message: string;
  data: IGetAppointmentUserResponse[];
  error?: string;
}





//mechanic lang for get all information 
export interface Appointment {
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
    schedule_time: string;
    status: string;
    created_at: string;
    updated_at: string;
    customer_firstname?: string;
    customer_lastname?: string;

}
export interface IGetAllAppointmentsResponse{
    appointment?: Appointment[];
    message?: string;
    error?: string;
}

