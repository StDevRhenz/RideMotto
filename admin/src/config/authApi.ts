import axiosInstance from "@/config/axiosInstance";
import type { LoginPayload, AuthResponse } from "@/types/auth.types";

export const authApi = {

  // pang login
  login: (data: LoginPayload) =>
    axiosInstance.post<AuthResponse>("/auth/admin/login", data),

  // pang logout
  // logout: () =>
  //   axiosInstance.post("/auth/logout"),

};