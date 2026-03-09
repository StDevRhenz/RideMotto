import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/types/auth.types";

interface AuthState {
  // ---- STATE ----
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  // ---- ACTIONS ----
  setAuth: (user: AuthUser, token: string, refreshToken: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // ---- INITIAL STATE ----
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,

      // ---- SET AUTH — after login ----
      setAuth: (user, token, refreshToken) =>
        set({
          user,
          token,
          refreshToken,
          isAuthenticated: true,
        }),

      // ---- CLEAR AUTH — after logout ----
      clearAuth: () =>
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "auth-storage", // key sa localStorage
      // ✅ I-persist lahat except isAuthenticated — derive na lang natin
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
      }),
    }
  )
);



// Ganto naman Gamitin
// // Sa kahit anong component
// const { user, isAuthenticated, setAuth, clearAuth } = useAuthStore();

// // Get specific lang
// const user = useAuthStore((state) => state.user);
// const isAuthenticated = useAuthStore((state) => state.isAuthenticated);