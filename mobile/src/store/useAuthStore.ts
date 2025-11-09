// import { create } from 'zustand'
// import { persist } from 'zustand/middleware'
// import AsyncStorage from '@react-native-async-storage/async-storage'
// import {
//   loginRequest,
//   registerRequest,
//   refreshTokenRequest,
//   updateUserRequest,
// } from '../services/authService'
// import {
//   ILoginRequest,
//   IRegisterRequest,
//   LoginResponse,
//   RegisterResponse,
//   UpdateUserRequest,
//   UpdateUserResponse,
//   refreshTokenResponse,
// } from '../types/authInterface'

// interface AuthState {
//   user: LoginResponse['user'] | null
//   loading: boolean
//   error: string | null
//   login: (data: ILoginRequest) => Promise<void>
//   register: (data: IRegisterRequest) => Promise<void>
//   logout: () => void
//   refreshToken: (token: string) => Promise<void>
//   updateUser: (data: UpdateUserRequest) => Promise<void>
// }

// // ✅ Wrapper para sa TypeScript + AsyncStorage
// const asyncStorage = {
//   getItem: async (name: string) => {
//     const value = await AsyncStorage.getItem(name)
//     return value ? JSON.parse(value) : null
//   },
//   setItem: async (name: string, value: AuthState) => {
//     await AsyncStorage.setItem(name, JSON.stringify(value))
//   },
//   removeItem: async (name: string) => {
//     await AsyncStorage.removeItem(name)
//   },
// }

// export const useAuthStore = create<AuthState>()(
//   persist(
//     (set) => ({
//       user: null,
//       loading: false,
//       error: null,

//       login: async (data) => {
//         set({ loading: true, error: null })
//         try {
//           const res: LoginResponse = await loginRequest(data)
//           if (res.user) set({ user: res.user })
//           else set({ error: res.error || 'Login failed' })
//         } catch (err: any) {
//           set({ error: err.message || 'Login failed' })
//         } finally {
//           set({ loading: false })
//         }
//       },

//       register: async (data) => {
//         set({ loading: true, error: null })
//         try {
//           const res: RegisterResponse = await registerRequest(data)
//           if (res.user) set({ user: res.user })
//           else set({ error: res.error || 'Registration failed' })
//         } catch (err: any) {
//           set({ error: err.message || 'Registration failed' })
//         } finally {
//           set({ loading: false })
//         }
//       },

//       logout: () => set({ user: null }),

//       refreshToken: async (token) => {
//         try {
//           const res: refreshTokenResponse = await refreshTokenRequest({ refreshToken: token })
//           if (res.user) set({ user: res.user })
//         } catch (err) {
//           console.log('Refresh token failed', err)
//           set({ user: null })
//         }
//       },

//       updateUser: async (data) => {
//         set({ loading: true, error: null })
//         try {
//           const res: UpdateUserResponse = await updateUserRequest(data)
//           if (res.user) set({ user: res.user })
//           else set({ error: res.error || 'Update failed' })
//         } catch (err: any) {
//           set({ error: err.message || 'Update failed' })
//         } finally {
//           set({ loading: false })
//         }
//       },
//     }),
//     {
//       name: 'auth-storage',
//       storage: asyncStorage,
//     }
//   )
// )
