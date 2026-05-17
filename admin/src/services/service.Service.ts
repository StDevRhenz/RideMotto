import { apiFetch } from '../config/api';

export const getAllServices = async () => {
    const result = await apiFetch('/services/selectServices', {
        method: 'GET',
    });
    return result;
}

export type ServicePayload = {
    user_id?: number;
    role?: string;
    name: string;
    description: string;
    price: number | string;
    discount_type?: 'none' | 'percentage' | 'fixed';
    discount_value?: number | string;
    availability?: boolean;
    image_url?: string;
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

export const createService = async (data: ServicePayload & { image?: File | null }) => {
    const hasImage = data.image instanceof File;
    const result = await apiFetch('/services/addService', {
        method: 'POST',
        body: hasImage ? toFormData(data) : JSON.stringify(data),
    });
    return result;
}

export const updateService = async (data: {
    service_id: number;
    name?: string;
    description?: string;
    price?: number | string;
    discount_type?: 'none' | 'percentage' | 'fixed';
    discount_value?: number | string;
    availability?: boolean;
    image_url?: string;
    image?: File | null;
}) => {
    const hasImage = data.image instanceof File;
    const result = await apiFetch('/services/updateService', {
        method: 'PUT',
        body: hasImage ? toFormData(data) : JSON.stringify(data),
    });
    return result;
}
