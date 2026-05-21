export interface IUser {
    user_id: number;
    firstname: string;
    lastname: string;
    password: string;
    email: string;
    role: 'customer' | 'mechanic' | 'admin' | 'staff';
    image_url?: string;
    phone?: string;
    address?: string;
    otp?: string;
    otp_expiry?: Date;
    specialty?: string;
}


export interface ILoginRequest {
    email: string;
    password: string;
}

export interface ILoginResponse {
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
        token?: string;
        refreshToken?: string;
    };
    error?: string;
}



export interface IRegisterRequest {
    firstname: string;
    lastname: string;
    email: string;
    password: string;
    confirmPassword?: string;
    role?: 'customer' | 'mechanic' | 'admin' | 'staff';
    phone?: string;
    address?: string;
    specialty?: string;
}

export interface IRegisterResponse {
    message: string;
    user?: {
        user_id: number;
        firstname: string;
        lastname: string;
        userName?: string;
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
    errors?: Record<string, string>;
}


export interface IUpdateUserRequest {
    user_id: number;
    firstname?: string;
    lastname?: string;
    email?: string;
    password?: string;
    role?: 'customer' | 'mechanic' | 'admin' | 'staff';
    phone?: string;
    address?: string;
    image_url?: string;
    specialty?: string; // optional mechanic specialty update
}

export interface IUpdateUserResponse {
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

export interface IforgotPasswordRequest {
  email: string;
}

export interface IforgotPasswordResponse {
    message: string;
    otp?: string;
    error?: string;
}

export interface IverifyOTPRequest {
    email: string;
    otp: string;
}
export interface IverifyOTPResponse {
    message: string;
    success?: boolean;
    error?: string;
}
export interface IHistoryRequest {
    user_id: number;
}
export interface IHistoryResponse {
    success: boolean;
    data?: any[];
    error?: string;
}
export interface IrefreshTokenRequest {
    refreshToken: string;
}
export interface IrefreshTokenResponse {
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