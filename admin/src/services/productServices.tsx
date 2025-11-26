//Inventory sa View

import { apiFetch } from './api';

export const getAllServices = async () => {
    const result = await apiFetch('/services/selectServices', {
        method: 'GET',
    });
    return result;
}