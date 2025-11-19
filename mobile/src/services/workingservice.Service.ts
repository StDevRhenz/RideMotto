import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';
import { apiFetch } from '../api/index';
import { ISelectServiceResponse,
  ICreateAppointmentResponse, 
  ICreateAppointmentRequest,
  IGetAppointmentUserResponse
} from '../types/serviceInterface';

export const getServices = async (): Promise<ISelectServiceResponse> => {
  try {
    const response: ISelectServiceResponse = await apiFetch('/services/selectServices', {
      method: 'GET',
    });
    
    return {
      message: response.message,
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

//History of Appointments for Users
export const getAppointmentDetails = async (customer_id: number): Promise<IGetAppointmentUserResponse> => {
  try {
    const response = await apiFetch('/appointment/getUserHistory', {
      method: 'GET',
      body: JSON.stringify({ customer_id }),
    });

    console.log("Get Appointment Details Response:", response);

    return response as IGetAppointmentUserResponse;
  } catch (error: any) {
    return {
      appointment_id: 0,
      customer_id: 0,
      service_id: 0,
      mechanic_id: null,
      scheduled_date: "",
      status: "",
      created_at: "",
      updated_at: "",
      error: error.message || "Network error",
    };
  }
};