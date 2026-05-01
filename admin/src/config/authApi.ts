import axiosInstance from "@/config/axiosInstance";
import type { LoginPayload, AuthResponse } from "@/types/auth.types";

export const authApi = {

  login: (data: LoginPayload) =>
    axiosInstance.post<AuthResponse>("/auth/admin/login", data),

  updateProfile: (formData: FormData) =>
    axiosInstance.post("/auth/update", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // pang logout
  // logout: () =>
  //   axiosInstance.post("/auth/logout"),
};