import { apiFetch } from '../config/api';

//testing lang
export const getAllUserAcc = async () => {
  const accounts = await apiFetch('/auth/getAllUsersAccount',
    { method: 'POST' });
  return accounts;
};

export const updateUserRole = async (userId: number, newRole: string) => {
  return await apiFetch('/auth/updateUserRole', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, role: newRole }),
    headers: { 'Content-Type': 'application/json' }
  });
};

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
