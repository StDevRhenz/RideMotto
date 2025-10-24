import { apiFetch } from "../api/index";
import { ILoginRequest, LoginResponse } from "../types/authType";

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