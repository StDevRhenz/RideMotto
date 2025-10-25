export interface IUser {
    user_id: number;
    name: string;
    password: string;
    email: string;
    role: 'customer' | 'mechanic' | 'admin' | 'staff';
    image_url?: string;
    phone?: string;
    address?: string;
    otp?: string;
    otp_expiry?: Date;
}


export interface ILoginRequest {
    email: string;
    password: string;
}

export interface ILoginResponse {
    message: string;
    user?: {
        user_id: number;
        name: string;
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



export interface IRegisterRequest {
    name: string;
    email: string;
    password: string;
    confirmPassword?: string;
    role?: 'customer' | 'mechanic' | 'admin' | 'staff';
    phone?: string;
    address?: string;
}

export interface IRegisterResponse {
    message: string;
    user?: {
        user_id: number;
        name: string;
        email: string;
        role: 'customer' | 'mechanic' | 'admin' | 'staff';
        phone?: string;
        address?: string;
        token: string;
        refreshToken: string;
    };
    error?: string;
}


export interface IUpdateUserRequest {
    user_id: number;
    name?: string;
    email?: string;
    password?: string;
    role?: 'customer' | 'mechanic' | 'admin' | 'staff';
    phone?: string;
    address?: string;
    image_url?: string;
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