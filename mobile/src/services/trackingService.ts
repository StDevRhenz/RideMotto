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
  data: AssistanceRequest,
  imageUri?: string | null 
): Promise<AssistanceResponse> => {
  try {
    let body: FormData | string;
    let headers: Record<string, string> = {};

    if (imageUri) {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if ((data as any)[key] != null)
          formData.append(key, String((data as any)[key]));
      });
      formData.append("image", {
        uri: imageUri,
        name: `problem_${Date.now()}.jpg`,
        type: "image/jpeg",
      } as any);
      body = formData;
      headers["Content-Type"] = "multipart/form-data";
    } else {
      body = JSON.stringify(data);
      headers["Content-Type"] = "application/json";
    }

    const response = await apiFetch('/tracking/requestAssistance', {
      method: 'POST',
      headers,
      body,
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

// =========================
// Rescue History (Completed Tracking) for Customer
// =========================
export const getRescueHistoryService = async (customer_id: number) => {
  try {
    const response = await apiFetch('/tracking/getUserRescueHistory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_id })
    });
    return response; // { success, message, data }
  } catch (error) {
    console.error('Get Rescue History API error:', error);
    throw error;
  }
};