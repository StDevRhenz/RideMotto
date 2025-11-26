import { apiFetch } from '../config/api';

//testing lang
export const fetchPing = async () => {
  const data = await apiFetch('/ping');
  return data;
};

export const getAllUserAcc = async () => {
    
}