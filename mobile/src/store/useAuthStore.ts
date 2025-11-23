import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

interface UserSession {
  user_id?: string;
  userName?: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  role?: string;
  token?: string;
  refreshToken?: string;
  phone?: string;
  address?: string;
  specialty?: string;
  image_url?: string;
}

interface AuthState {
  user: UserSession | null;
  loading: boolean;
  setUser: (user: UserSession) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: true,
      
      setUser: (user) => {
        set({
          user: {
            ...user,
            userName: user.userName ?? `${user.firstname ?? ''} ${user.lastname ?? ''}`.trim(),
            user_id: user.user_id?.toString() ?? '',
          },
          loading: false,
        });
      },

      logout: () => set({ user: null }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
