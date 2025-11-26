import { apiFetch } from '../config/api';

//testing lang
export const getAllUserAcc = async () => {
  const accounts = await apiFetch('/auth/getAllUsersAccount',
    { method: 'POST' });
  return accounts;
};