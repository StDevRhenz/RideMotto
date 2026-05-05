import axiosInstance from "@/config/axiosInstance";
import type {
  AuthMessageResponse,
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  ResetPasswordPayload,
  VerifyOtpPayload,
} from "@/types/auth.types";

export const authApi = {

  login: (data: LoginPayload) =>
    axiosInstance.post<AuthResponse>("/auth/admin/login", data),

  forgotPassword: (data: ForgotPasswordPayload) =>
    axiosInstance.post<AuthMessageResponse>("/auth/forgot-password", data),

  verifyOtp: (data: VerifyOtpPayload) =>
    axiosInstance.post<AuthMessageResponse>("/auth/verify-otp", data),

  resetPassword: (data: ResetPasswordPayload) =>
    axiosInstance.post<AuthMessageResponse>("/auth/reset-password", data),

  updateProfile: (formData: FormData) =>
    axiosInstance.post("/auth/update", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // pang logout
  // logout: () =>
  //   axiosInstance.post("/auth/logout"),
};