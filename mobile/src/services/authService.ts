import { apiFetch } from '../api/index';
import {
  ILoginRequest,
  LoginResponse,
  resetPasswordResponse,
  verifyOTPResponse,
  IRegisterRequest,
  RegisterResponse,
  IforgotPasswordRequest,
  forgotPasswordResponse,
  IresetPasswordRequest,
  IverifyOTPRequest,
  IrefreshTokenRequest,
  refreshTokenResponse,
  UpdateUserRequest,
  UpdateUserResponse,
  getUserRequest
} from '../types/authInterface';

export const loginRequest = async (data: ILoginRequest): Promise<LoginResponse> => {
  try {
    const response = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    console.log('Login response from backend:', response);
    return response;
  } catch (error) {
    console.error('Login API error:', error);
    throw error;
  }
};

export const registerRequest = async (data: IRegisterRequest): Promise<RegisterResponse> => {
  try {
    const response = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    console.log('Register response from backend:', response);
    return response;
  } catch (error) {
    console.error('Register API error:', error);
    throw error;
  }
};

export const forgotPasswordRequest = async (data: IforgotPasswordRequest): Promise<forgotPasswordResponse> => {
  try {
    console.log('Forgot Password request data:', data);
    const response = await apiFetch('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    console.log('Forgot Password response from backend:', response);
    return response;
  } catch (error) {
    console.error('Forgot Password API error:', error);
    throw error;
  }
};

export const verifyOTPRequest = async (data: IverifyOTPRequest): Promise<verifyOTPResponse> => {
  try {
    console.log('Sending OTP:', data.otp);
    const response = await apiFetch('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    console.log('Verify OTP response from backend:', response);
    return response;
  } catch (error) {
    console.error('Verify OTP API error:', error);
    throw error;
  }
};

export const resetPasswordRequest = async (data: IresetPasswordRequest): Promise<resetPasswordResponse> => {
  try {
    const response = await apiFetch('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    console.log('Reset Password response from backend:', response);
    return response;
  } catch (error) {
    console.error('Reset Password API error:', error);
    throw error;
  }
};

export const refreshTokenRequest = async (data: IrefreshTokenRequest): Promise<refreshTokenResponse> => {
  try {
    const response = await apiFetch('/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    console.log('Refresh Token response from backend:', JSON.stringify(response, null, 2));
    return response;
  } catch (error) {
    console.error('Refresh Token API error:', error);
    throw error;
  }
};

export const verifyTokenRequest = async (token: string): Promise<boolean> => {
  try {
    const response = await apiFetch('/auth/verify-token', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.valid === true;
  } catch (error) {
    console.error('Verify token error:', error);
    return false;
  }
};

export const updateUserRequest = async (data: UpdateUserRequest): Promise<UpdateUserResponse> => {
  try {
    let body: FormData | string;
    let headers: Record<string, string> = {};

    const hasLocalImage = data.image_url?.startsWith("file://");

    if (hasLocalImage) {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (key !== "image_url") formData.append(key, (data as any)[key]);
      });

      formData.append("image", {
        uri: data.image_url,
        name: `profile_${Date.now()}.jpg`,
        type: "image/jpeg",
      } as any);

      body = formData;
      headers['Content-Type'] = 'multipart/form-data';
    } else {
      body = JSON.stringify(data);
      headers["Content-Type"] = "application/json";
    }

    const response = await apiFetch("/auth/update", {
      method: "POST",
      body,
      headers,
    });

    return response;
  } catch (error) {
    console.error("Update User API error:", error);
    throw error;
  }
};


//get all User information
export const getAllUserInfoRequests = async (data: getUserRequest ) => {
  try {
    const response = await apiFetch('/auth/getUserInformation', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    console.log('Login response from backend:', response);
    return response;
    
  } catch (error) {
    console.error('Refresh Token API error:', error);
    throw error;
  }
}
