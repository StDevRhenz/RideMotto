import { apiFetch } from './api';

//testing lang
export const getAllAppointments = async () => {
  const result = await apiFetch('/appointment/getAllAppointments', {
    method: 'POST',
  });
  return result;
};