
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

export interface IGetAppointmentUserResquest{
    appointment_id: number;
}

export interface IGetAppointmentUserResponse{
    appointment_id: number;
    customer_id: number;
    service_id: number;
    mechanic_id?: number | null;
    scheduled_date: string;
    status: string;
    created_at: string;
    updated_at: string;
    error?: string;
    message?: string;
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