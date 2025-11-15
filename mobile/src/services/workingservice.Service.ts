import { apiFetch } from '../api/index';
import { ISelectServiceResponse, ICreateAppointmentResponse, ICreateAppointmentRequest } from '../types/serviceInterface';

export const getServices = async (): Promise<ISelectServiceResponse> => {
  try {
    const response: ISelectServiceResponse = await apiFetch('/services/selectServices', {
      method: 'GET',
    });
    
    return {
      message: response.message ?? "No data",
      services: response.services,
      mechanics: response.mechanics
    };
  } catch (error) {
    console.error('Get Services API error:', error);
    return { 
      message: 'API Error', 
      services: [], 
      mechanics: [] 
    };
  }
};

export const createAppointment = async (appointmentData: ICreateAppointmentRequest): Promise<ICreateAppointmentResponse> => {

  try {
    const response = await apiFetch('/appointment/createAppointment', {
      method: 'POST',
      body: JSON.stringify(appointmentData),
    });

    console.log("Na send na ang request na", response);

    return response as ICreateAppointmentResponse;

  } catch (error: any) {
    return {
      appointment_id: 0,
      customer_id: 0,
      service_id: 0,
      mechanic_id: null,
      scheduled_date: "",
      status: "",
      created_at: "",
      error: error.message || "Network error",
    };
  }
};