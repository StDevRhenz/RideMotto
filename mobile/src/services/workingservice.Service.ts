import { apiFetch } from '../api/index';
import { ISelectServiceResponse } from '../types/serviceInterface';

export const getServices = async (): Promise<ISelectServiceResponse> => {
  try {
    const response: ISelectServiceResponse = await apiFetch('/services/selectServices', {
      method: 'GET',
    });
    
    return {
      message: response.message ?? "No data",
      services: response.services,
      mechanics: response.mechanics
    };
  } catch (error) {
    console.error('Get Services API error:', error);
    return { 
      message: 'API Error', 
      services: [], 
      mechanics: [] 
    };
  }
};