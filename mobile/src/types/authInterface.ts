// Request type for login API
export interface ILoginRequest {
  email: string;
  password: string;
}

// Response type for login API
export interface LoginResponse {
    message: string;
    user?: {
        user_id: number;
        firstname: string;
        lastname: string;
        userName?: string;
        email: string;
        role: 'customer' | 'mechanic' | 'admin' | 'staff';
        image_url?: string;
        phone?: string;
        address?: string;
        specialty?: string;
        token: string;
        refreshToken: string;
    };
    error?: string;
}

// Request type for register API
export interface IRegisterRequest {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// Response type for register API
export interface RegisterResponse {
    message: string;
    user?: {
        user_id: number;
        firstname: string;
        lastname: string;
        email: string;
        role: 'customer' | 'mechanic' | 'admin' | 'staff';
        phone?: string;
        address?: string;
        image_url?: string;
        specialty?: string;
        token: string;
        refreshToken: string;
    };
    error?: string;
}

// Request type for update user Profile API
export interface UpdateUserRequest {
  user_id: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  address?: string;
  image_url?: string;
  password?: string;
}

// Response type for update user Profile API
export interface UpdateUserResponse {
    message: string ;
    user?: {
        user_id: number;
        name: string;
        email: string;
        password?: string;
        role: 'customer' | 'mechanic' | 'admin' | 'staff';
        phone?: string;
        address?: string;
        image_url?: string;
    };
    error?: string;
}

// Request type for forgot password API
export interface IforgotPasswordRequest {
  email: string;
}

// Response type for forgot password API
export interface forgotPasswordResponse {
  message: string;
  error?: string;
}

// Request type for verify OTP API
export interface IverifyOTPRequest {
    email: string;
    otp: string;
}

// Response type for verify OTP API
export interface verifyOTPResponse {
  message: string;
  success?: boolean;
  error?: string;
}

// Request type for reset password API
export interface IresetPasswordRequest {
    email: string;
    newPassword: string;
}

// Response type for reset password API
export interface resetPasswordResponse {
  message: string;
  user?: {
    user_id: number;
    firstname: string;
    lastname: string;
    userName?: string;
    email: string;
    role: 'customer' | 'mechanic' | 'admin' | 'staff';
    image_url?: string;
    phone?: string;
    address?: string;
    token: string;
    refreshToken: string;
  };
  error?: string;
}

// Request type for refresh token API
export interface IrefreshTokenRequest {
  refreshToken: string;
}

// Response type for refresh token API
export interface refreshTokenResponse {
  accessToken: string;
  user: {
      user_id: number;
      firstname: string;
      lastname: string;
      userName?: string;
      email: string;
      role: 'customer' | 'mechanic' | 'admin' | 'staff';
      image_url?: string;
      phone?: string;
      address?: string;
      specialty?: string;
      token: string;
      refreshToken: string;
  };
  error?: string;
}

export interface getUserRequest{
  user_id: number;
}

export interface getUserResponse{
  message: string;
  user: {
      user_id: number;
      firstname: string;
      lastname: string;
      userName?: string;
      email: string;
      role: 'customer' | 'mechanic' | 'admin' | 'staff';
      image_url?: string;
      phone?: string;
      address?: string;
      specialty?: string;
      token: string;
      refreshToken: string;
  };
  error?: string;
}