//Inventory sa View

import { apiFetch } from '../config/api';

export const getAllProduct = async () => {
    const result = await apiFetch('/products/getAllProduct', {
        method: 'GET',
    });
    // console.log('Hyacinth:', result);
    return result;
}

export const createProduct = async (data: {
    productname: string;
    description: string;
    price: number | string;
    category: string;
    availability?: boolean;
    image_url?: string;
    quantity?: number; //di muna naka strict
}) => {
    const result = await apiFetch('/products/createProduct', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return result;
}

export const updateProduct = async (data: {
    user_id: number;
    product_id: number;
    availability?: boolean;
    productname?: string;
    description?: string;
    price?: number | string;
    category?: string;
    image_url?: string;
    quantity?: number;
}) => {
    const result = await apiFetch('/products/updateProduct', {
        method: 'PATCH',
        body: JSON.stringify(data),
    });
    return result;
}