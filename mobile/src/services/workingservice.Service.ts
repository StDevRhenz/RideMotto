import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';
import { apiFetch } from '../api/index';
import { ISelectServiceResponse,
  ICreateAppointmentResponse, 
  ICreateAppointmentRequest,
  IGetAppointmentUserResponse,
  IGetAppointmentUserResponseWrapper,
  IRequestCancellationRequest,
  IRequestCancellationResponse,
  IMechanic,
  Service,
  // IGetAllAppointmentsRequest,
  IGetAllAppointmentsResponse,
  IGetAvailableSlotsResponse,
  IUnavailableDate
} from '../types/serviceInterface';

const filterAvailableServices = (services?: Service[]): Service[] => {
  return services?.filter(service => service.availability !== false) || [];
};

export const getServices = async (): Promise<ISelectServiceResponse> => {
  try {
    const response: ISelectServiceResponse = await apiFetch('/services/selectServices', {
      method: 'GET',
    });
    
    return {
      message: response.message,
      services: filterAvailableServices(response.services), // Filter available services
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

export const getAvailableSlots = async (date: string): Promise<IGetAvailableSlotsResponse> => {
  try {
    const response = await apiFetch('/appointment/getAvailableAppointments', {
      method: 'POST',
      body: JSON.stringify({ date }),
    });
 
    return response as IGetAvailableSlotsResponse;
  } catch (error: any) {
    console.error('Get Available Slots API error:', error);
    return {
      date,
      slots: [],
      error: error.message || 'Failed to fetch available slots',
    };
  }
};

export const createAppointment = async (
  appointmentData: ICreateAppointmentRequest
): Promise<ICreateAppointmentResponse> => {
  try {
    console.log("Creating appointment with data:", appointmentData);

    let body: any;
    let headers: Record<string, string> = {};

    if (appointmentData.proof_image_url?.startsWith('file://')) {
      const formData = new FormData();

      formData.append('customer_id', appointmentData.customer_id.toString());
      formData.append('services', JSON.stringify(appointmentData.services));

      if (appointmentData.mechanic_id)
        formData.append('mechanic_id', appointmentData.mechanic_id.toString());

      formData.append('schedule_date', appointmentData.schedule_date);
      formData.append('schedule_time', appointmentData.schedule_time);

      if (appointmentData.payment_method)
        formData.append('payment_method', appointmentData.payment_method);

      formData.append('proof_image', {
        uri: appointmentData.proof_image_url,
        name: `payment_${Date.now()}.jpg`,
        type: 'image/jpeg',
      } as any);

      body = formData;
      headers['Content-Type'] = 'multipart/form-data';

    } else {
      body = JSON.stringify(appointmentData);
      headers['Content-Type'] = 'application/json';
    }

    const response = await apiFetch('/appointment/createAppointment', {
      method: 'POST',
      body,
      headers,
    });

    console.log("Na send na ang request na", response);
    return response as ICreateAppointmentResponse;

  } catch (error: any) {
    return {
      appointment_id: 0,
      customer_id: 0,
      services: [],
      schedule_date: "",
      schedule_time: "",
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

//mechanic get all appointments assigned to them

export const getMechanicHistory = async (mechanic_id: number): Promise<IGetAllAppointmentsResponse> => {
  try {
    const response = await apiFetch(`/appointment/getMechanicHistory/${mechanic_id}`, {
      method: 'POST',
    });
    return response;
  } catch (error: any) {
    return { message: error.message || "Network error" };
  }
}

export const getMechanicReservations = async (mechanic_id: number): Promise<IGetAllAppointmentsResponse> => {
  try {
    const response = await apiFetch(`/appointment/getMechanicReservations/${mechanic_id}`, {
      method: 'POST',
    });
    return response;
  } catch (error: any) {
    return { message: error.message || "Network error" };
  }
}

export const getUnavailableDates = async (): Promise<IUnavailableDate[]> => {
  try {
    const response = await apiFetch('/appointment/getUnavailableDates', {
      method: 'GET',
    });
    return response;
  } catch (error: any) {
    throw new Error(error.message || "Network error");
  }
}
