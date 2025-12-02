import { apiFetch } from '../config/api';

//testing lang
export const getAllAppointments = async () => {
  const result = await apiFetch('/appointment/getAllAppointments', {
    method: 'POST',
  });
  return result;
};

export const updateAppointment = async (appointment_id: number, status: string) => {
  const result = await apiFetch('/appointment/updateAppointment', {
    method: 'POST',
    body: JSON.stringify({ appointment_id, status }),
    headers: { 'Content-Type': 'application/json' },
  });
  return result;
};
