import { apiFetch } from '../api/index';
import {
    IProduct,
    ISelectProductResponse,
} from '../types/productsInterface';

export const getProducts = async (): Promise<ISelectProductResponse> => {
    try {
        const response = await apiFetch('/products/getAllProduct', {
            method: 'GET',
        });
        // console.log('Get Products response from backend:', response);
        return response;

    } catch (error) {
        console.error('Get Products API error:', error);
        throw error;
    }
}