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
  firstname: string;
  lastname: string;
  email: string;
  role: string;
  specialty?: string;
}