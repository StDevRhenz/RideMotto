import { authApi } from "@/config/authApi";
import { tokenUtils } from "@/utils/tokenUtils";
import { useAuthStore } from "@/store/authStore";
import type { LoginPayload } from "@/types/auth.types";

export const authService = {

  login: async (data: LoginPayload) => {
    const res = await authApi.login(data);
    console.log("Login response:", res.data); //pang debug wag tatanggalin
    const { user, ...rest } = res.data;

    if (!user || !rest) throw new Error("Login failed");
    
    tokenUtils.saveToken(user.token!);
    tokenUtils.saveRefreshToken(user.refreshToken!);

    useAuthStore.getState().setAuth(user, user.token!, user.refreshToken!);

    return user;
  },

  logout: async () => {
    try {
      // await authApi.logout();
    } finally {
      tokenUtils.clearAll();
      useAuthStore.getState().clearAuth();
    }
  },

};