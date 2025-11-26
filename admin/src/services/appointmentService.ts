import { apiFetch } from './api';

//testing lang
export const getAllAppointments = async () => {
  const data = await apiFetch('/appointment/getAllAppointments', {
    method: 'POST',
  });
  return data;
};