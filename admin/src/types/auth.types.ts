export type UserRole = 'customer' | 'mechanic' | 'admin' | 'staff';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface FirstAdminSetupPayload {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  address?: string;
}

export interface FirstAdminSetupOtpResponse {
  message: string;
  expiresAt: string;
  error?: string;
  errors?: Record<string, string>;
}

export interface FirstAdminSetupVerifyPayload {
  email: string;
  otp: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ResetPasswordPayload {
  email: string;
  newPassword: string;
}

export interface AuthUser {
  user_id: number;
  firstname: string;
  lastname: string;
  userName?: string;
  email: string;
  role: UserRole;
  image_url?: string;
  phone?: string;
  address?: string;
  specialty?: string;
}


export interface AuthResponse {
  message: string;
  user?: AuthUser & {
    token: string;
    refreshToken: string;
  };
  error?: string;
  errors?: Record<string, string>;
}

export interface RefreshTokenPayload {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  user: AuthUser & {
    token: string;
    refreshToken: string;
  };
  error?: string;
}

export interface AuthMessageResponse {
  message: string;
  error?: string;
  errors?: Record<string, string>;
}

export interface AdminSetupStatusResponse {
  message: string;
  hasAdmin: boolean;
  error?: string;
}