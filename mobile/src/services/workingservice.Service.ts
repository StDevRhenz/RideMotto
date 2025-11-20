import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';
import { apiFetch } from '../api/index';
import { ISelectServiceResponse,
  ICreateAppointmentResponse, 
  ICreateAppointmentRequest,
  IGetAppointmentUserResponse,
  IGetAppointmentUserResponseWrapper,
  IRequestCancellationRequest,
  IRequestCancellationResponse,
  IMechanic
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

export const getMechanics = async (): Promise<IMechanic[]> => {
  try {
    const response: ISelectServiceResponse = await apiFetch('/services/selectServices', {
      method: 'GET',
    });
    
    return response.mechanics || [];
  } catch (error) {
    console.error('Get Mechanics API error:', error);
    return [];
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
export const getAppointmentDetails = async (customer_id: number): Promise<IGetAppointmentUserResponseWrapper> => {
  try {
    const response = await apiFetch('/appointment/getUserHistory', {
      method: 'POST',
      body: JSON.stringify({ customer_id }),
    });

    console.log("Get Appointment Details Response:", response);

    const data: IGetAppointmentUserResponse[] = Array.isArray(response.data)
      ? response.data
      : [];

    return {
      message: response.message || "Success",
      data,
      error: response.error || undefined,
    };
  } catch (error: any) {
    return {
      message: "Network error",
      data: [],
      error: error.message || "Network error",
    };
  }
};

export const cancelAppointment = async (appointmentCancellationPayload: IRequestCancellationRequest): Promise<IRequestCancellationResponse> => {
  try {
    const response = await apiFetch('/appointment/requestCancellation', {
      method: 'POST',
      body: JSON.stringify(appointmentCancellationPayload),
    });

    return response as IRequestCancellationResponse;
  } catch (error: any) {
    return { message: error.message || "Network error" };
  }
};