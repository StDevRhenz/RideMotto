import { apiFetch } from '../api/index';
import { ISelectServiceResponse } from '../types/serviceInterface';


export const getServices = async (): Promise<ISelectServiceResponse> => {
  try {
    const response = await apiFetch('/services/selectServices', {
      method: 'GET',
    });
    // console.log('Get Services response from backend:', JSON.stringify(response, null, 2));
    return response;
  } catch (error) {
    console.error('Get Services API error:', error);
    throw error;
  }
};