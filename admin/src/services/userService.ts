// Remove this for axios
import { apiFetch } from '../config/api';

export const getAllUserAcc = async () => {
  const accounts = await apiFetch('/auth/getAllUsersAccount',
    { method: 'POST' });
  return accounts;
};

// export const updateUserRole = async (userId: number, newRole: string) => {
//   return await apiFetch('/auth/updateUserRole', {
//     method: 'POST',
//     body: JSON.stringify({ user_id: userId, role: newRole }),
//     headers: { 'Content-Type': 'application/json' }
//   });
// };

// export const updateUserSpecialty = async (userId: number, specialty: string) => {
//   return await apiFetch('/auth/update', {
//     method: 'POST',
//     body: JSON.stringify({ user_id: userId, specialty }),
//     headers: { 'Content-Type': 'application/json' }
//   });
// };

// export const updateUserGeneral = async (data: {
//   user_id: number;
//   firstname?: string;
//   lastname?: string;
//   email?: string;
//   phone?: string;
//   address?: string;
// }) => {
//   return await apiFetch('/auth/update', {
//     method: 'POST',
//     body: JSON.stringify(data),
//     headers: { 'Content-Type': 'application/json' }
//   });
// };

export const createUser = async (data: {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: string;
  phone?: string;
  address?: string;
}) => {
  return await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' }
  });
};



export const updateUser = async (data: {
  user_id: number;
  role?: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  address?: string;
  specialty?: string;
  availability?: 'available' | 'busy' | 'offline';
}) => {
  return await apiFetch('/auth/updateUser', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' }
  });
};