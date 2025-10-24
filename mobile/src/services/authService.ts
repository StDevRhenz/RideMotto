import { apiFetch } from "../api/index";
import { ILoginRequest, LoginResponse } from "../types/authType";
import { IRegisterRequest, RegisterResponse } from "../types/authType";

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
