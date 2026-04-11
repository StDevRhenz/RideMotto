import { apiFetch } from '../config/api';
import type {
  StoreUnavailableDate,
  UpdateAppointmentPayload,
  CreateAppointmentPayload,
  CreateAppointmentResponse,
  GetAvailableAppointmentsResponse,
} from '../types/appointment.type';



export const getAllAppointments = async () => {
  const result = await apiFetch('/appointment/getAllAppointments', {
    method: 'POST',
  });
  return result;
};

export const updateAppointment = async (payload: UpdateAppointmentPayload) => {
  const result = await apiFetch('/appointment/updateAppointment', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json' },
  });
  return result;
};

export const getUnavailableDates = async (): Promise<StoreUnavailableDate[]> => {
  const res = await apiFetch('/appointment/getUnavailableDates');
  return res as StoreUnavailableDate[];
};

export const createUnavailableDate = async (start_date: string, end_date: string, reason: string): Promise<StoreUnavailableDate> => {
  const res = await apiFetch('/appointment/createUnavailableDate', {
    method: 'POST',
    body: JSON.stringify({ start_date, end_date, reason }),
  });
  return res as StoreUnavailableDate;
};

export const updateUnavailableDate = async (id: number, start_date: string, end_date: string, reason: string): Promise<StoreUnavailableDate> => {
  const res = await apiFetch(`/appointment/updateUnavailableDate/${id}`, {
    method: 'POST',
    body: JSON.stringify({ start_date, end_date, reason }),
  });
  return res as StoreUnavailableDate;
};

export const deleteUnavailableDate = async (id: number): Promise<StoreUnavailableDate> => {
  const res = await apiFetch(`/appointment/deleteUnavailableDate/${id}`, {
    method: 'POST',
  });
  return res as StoreUnavailableDate;
};

export const createAppointment = async (
  payload: CreateAppointmentPayload
): Promise<CreateAppointmentResponse> => {
  const res = await apiFetch('/appointment/createAppointment', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json' },
  });

  return res as CreateAppointmentResponse;
};

export const getAvailableAppointments = async (date: string): Promise<GetAvailableAppointmentsResponse> => {
  const res = await apiFetch('/appointment/getAvailableAppointments', {
    method: 'POST',
    body: JSON.stringify({ date }),
    headers: { 'Content-Type': 'application/json' },
  });

  return res as GetAvailableAppointmentsResponse;
};