import { apiFetch } from '../config/api';
import type { GetAllUsersAccountResponse } from '@/types/user.types';

export const getAllUserAcc = async () => {
  const accounts = await apiFetch('/auth/getAllUsersAccount',
    { method: 'POST' });
  return accounts;
};

export const getAllUserAccv2 = async (): Promise<GetAllUsersAccountResponse> => {
  const accounts = await apiFetch('/auth/getAllUsersAccount', {
    method: 'POST',
  }) as GetAllUsersAccountResponse;
  console.log('Hyacinth:', accounts.data);

  return {
    message: accounts?.message ?? 'User accounts retrieved successfully',
    data: Array.isArray(accounts?.data) ? accounts.data : [],
  };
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

export const updateUserProfileImage = async (data: {
  user_id: number;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  address?: string;
  specialty?: string;
  image?: File | null;
}) => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null || key === 'image') return;
    formData.append(key, String(value));
  });

  if (data.image) formData.append('image', data.image);

  return await apiFetch('/auth/update', {
    method: 'POST',
    body: formData,
  });
};
