//Inventory sa View

import { apiFetch } from '../config/api';

export const getAllProduct = async () => {
    const result = await apiFetch('/products/getAllProduct', {
        method: 'GET',
    });
    // console.log('Hyacinth:', result);
    return result;
}

export const createProduct = async (data: Omit<ProductPayload, 'user_id' | 'product_id'> & {
    productname: string;
    description: string;
    price: number | string;
    category: string;
    availability?: boolean;
    discount_type?: 'none' | 'percentage' | 'fixed';
    discount_value?: number | string;
    image_url?: string;
    quantity?: number; //di muna naka strict
    image?: File | null;
}) => {
    const hasImage = data.image instanceof File;
    const result = await apiFetch('/products/createProduct', {
        method: 'POST',
        body: hasImage ? toFormData(data as ProductPayload & { image?: File | null }) : JSON.stringify(data),
    });
    return result;
}

export type ProductPayload = {
    user_id: number;
    product_id: number;
    availability?: boolean;
    productname?: string;
    description?: string;
    price?: number | string;
    discount_type?: 'none' | 'percentage' | 'fixed';
    discount_value?: number | string;
    category?: string;
    image_url?: string;
    quantity?: number;
}

const toFormData = (data: Record<string, unknown> & { image?: File | null }) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null || key === 'image') return;
        formData.append(key, String(value));
    });
    if (data.image) formData.append('image', data.image);
    return formData;
}

export const updateProduct = async (data: ProductPayload & { image?: File | null }) => {
    const hasImage = data.image instanceof File;
    const result = await apiFetch('/products/updateProduct', {
        method: 'PATCH',
        body: hasImage ? toFormData(data) : JSON.stringify(data),
    });
    return result;
}
