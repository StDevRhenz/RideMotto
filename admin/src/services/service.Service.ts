import { apiFetch } from '../config/api';

export const getAllServices = async () => {
    const result = await apiFetch('/services/selectServices', {
        method: 'GET',
    });
    return result;
}

export const createService = async (data: {
    name: string;
    description: string;
    price: number | string;
    availability?: boolean;
    image_url?: string;
}) => {
    const result = await apiFetch('/services/addService', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return result;
}

export const updateService = async (data: {
    service_id: number;
    name?: string;
    description?: string;
    price?: number | string;
    availability?: boolean;
    image_url?: string;
}) => {
    const result = await apiFetch('/services/updateService', {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return result;
}