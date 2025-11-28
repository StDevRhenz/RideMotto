import {  
    AssistanceRequest, 
    AssistanceResponse, 
    companyLocation 
} from "../types/tracking.interface";
import { apiFetch } from '../api/index';

export const getCompanyLocationService = async (): Promise<companyLocation> => {
    try {
        const response = await apiFetch('/tracking/getCompanyLocation', {
            method: 'POST',
        });
        
        return response;

    } catch (error) {
        console.error('Get Company Location API error:', error);
        throw error;
    }
}

export const requestAssistanceService = async (
  data: AssistanceRequest
): Promise<AssistanceResponse> => {
  try {
    const response = await apiFetch('/tracking/requestAssistance', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    return response as AssistanceResponse;
  } catch (error) {
    console.error('Request Assistance API error:', error);
    throw error;
  }
};

export const getPaymentTrackingbyIdService = async () => {
  try {
    
  } catch (error) {
    
  }
}