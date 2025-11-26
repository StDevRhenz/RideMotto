import { apiFetch } from '../config/api';

export const getAllServices = async () => {
    const result = await apiFetch('/services/selectServices', {
        method: 'GET',
    });
    return result;
}