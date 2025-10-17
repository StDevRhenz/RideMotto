export interface ILoginRequest {
    email: string;
    password: string;
}

export interface ILoginResponse {
    message: string;
    user?: {
        id: number;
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

export interface IUser {
    user_id: number;
    name: string;
    password: string;
    email: string;
    role: 'customer' | 'mechanic' | 'admin' | 'staff';
    image_url?: string;
    phone?: string;
    address?: string;
}

export interface IRegisterRequest {
    name: string;
    email: string;
    password: string;
    role?: 'customer' | 'mechanic' | 'admin' | 'staff';
    phone?: string;
    address?: string;
}