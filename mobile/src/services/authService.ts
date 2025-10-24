import { apiFetch } from "../api/index";
import { ILoginRequest, LoginResponse, resetPasswordResponse, verifyOTPResponse } from "../types/authType";
import { IRegisterRequest, RegisterResponse } from "../types/authType";
import { IforgotPasswordRequest, forgotPasswordResponse } from "../types/authType";

export const loginRequest = async (data: ILoginRequest): Promise<LoginResponse> => {
  try {
    const response = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
    console.log("Login response from backend:", response);
    return response;
  } catch (error) {
    console.error("Login API error:", error);
    throw error;
  }
};

export const registerRequest = async (data: IRegisterRequest): Promise<RegisterResponse> => {
  try {
    const response = await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    console.log("Register response from backend:", response);
    return response;
  } catch (error) {
    console.error("Register API error:", error);
    throw error;
  }
};

export const forgotPasswordRequest = async (data: IforgotPasswordRequest): Promise<forgotPasswordResponse> => {
  try {
    const response = await apiFetch("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(data),
    });
    console.log("Forgot Password response from backend:", response);
    return response;
  } catch (error) {
    console.error("Forgot Password API error:", error);
    throw error;
  }
};


export const verifyOTPRequest = async (data: { email: string; otp: string }): Promise<verifyOTPResponse> => {
  try {
    const response = await apiFetch("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(data),
    });
    console.log("Verify OTP response from backend:", response);
    return response;
  } catch (error) {
    console.error("Verify OTP API error:", error);
    throw error;
  }
};

export const resetPasswordRequest = async (data: { email: string; newPassword: string }): Promise<resetPasswordResponse> => {
  try {
    const payload = { email: data.email, newPassword: data.newPassword };
    const response = await apiFetch("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    console.log("Reset Password response from backend:", response);
    return response;
  } catch (error) {
    console.error("Reset Password API error:", error);
    throw error;
  }
};
