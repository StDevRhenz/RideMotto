//Inventory sa View

import { apiFetch } from '../config/api';

export const getAllProduct = async () => {
    const result = await apiFetch('/products/getAllProduct', {
        method: 'GET',
    });
    return result;
}