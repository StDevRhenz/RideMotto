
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