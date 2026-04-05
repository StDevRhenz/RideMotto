// import type { UserRole } from './auth.types';

// export interface User {
//   user_id: number;
//   firstname: string;
//   lastname: string;
//   userName?: string;
//   email: string;
//   role: UserRole;
//   image_url?: string;
//   phone?: string;
//   address?: string;
//   specialty?: string;
// }

// export interface UpdateUserPayload {
//   user_id: number;
//   firstname?: string;
//   lastname?: string;
//   email?: string;
//   password?: string;
//   role?: UserRole;
//   phone?: string;
//   address?: string;
//   image_url?: string;
//   specialty?: string;
// }

export interface User {
  user_id: number;
  role: UserRole;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string;
  address?: string;
  image_url?: string;
  created_at?: string;
  specialty?: string;
  availability?: UserAvailability;
}

export type UserRole = 'customer' | 'mechanic' | 'admin' | 'staff';

export type UserAvailability = 'available' | 'busy' | 'offline';

export interface GetAllUsersAccountResponse {
  message: string;
  data: User[];
}

export interface CreateUserPayload {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  address?: string;
}

export interface UpdateUserPayload {
  user_id: number;
  role?: UserRole;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  address?: string;
  specialty?: string;
  availability?: UserAvailability;
}