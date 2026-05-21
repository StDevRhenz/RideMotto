import axiosInstance from "@/config/axiosInstance";
import type {
  AdminSetupStatusResponse,
  AuthMessageResponse,
  AuthResponse,
  FirstAdminSetupPayload,
  FirstAdminSetupOtpResponse,
  FirstAdminSetupVerifyPayload,
  ForgotPasswordPayload,
  LoginPayload,
  ResetPasswordPayload,
  VerifyOtpPayload,
} from "@/types/auth.types";

export const authApi = {

  getAdminSetupStatus: () =>
    axiosInstance.get<AdminSetupStatusResponse>("/auth/admin-setup-status"),

  requestFirstAdminOtp: (data: FirstAdminSetupPayload) =>
    axiosInstance.post<FirstAdminSetupOtpResponse>("/auth/setup-first-admin", data),

  verifyFirstAdminSetup: (data: FirstAdminSetupVerifyPayload) =>
    axiosInstance.post<AuthResponse>("/auth/setup-first-admin/verify-otp", data),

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