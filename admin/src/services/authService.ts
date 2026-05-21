import { authApi } from "@/config/authApi";
import { tokenUtils } from "@/utils/tokenUtils";
import { useAuthStore } from "@/store/authStore";
import type { LoginPayload } from "@/types/auth.types";

export const authService = {

  login: async (data: LoginPayload) => {
    const res = await authApi.login(data);
    console.log("Login response:", res.data);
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

  updateProfile: async (fields: {
    firstname?: string
    lastname?: string
    phone?: string
    address?: string
    password?: string
    image?: File | null
  }) => {
    const user = useAuthStore.getState().user
    if (!user) throw new Error("Not authenticated")

    const formData = new FormData()
    formData.append("user_id", String(user.user_id))

    // !== undefined para hindi ma-skip ang empty strings
    if (fields.firstname !== undefined) formData.append("firstname", fields.firstname)
    if (fields.lastname  !== undefined) formData.append("lastname",  fields.lastname)
    if (fields.phone     !== undefined) formData.append("phone",     fields.phone)
    if (fields.address   !== undefined) formData.append("address",   fields.address)
    if (fields.password  !== undefined) formData.append("password",  fields.password)
    if (fields.image)                   formData.append("image",     fields.image)

    const res = await authApi.updateProfile(formData)

    if (res.data.error) throw new Error(res.data.message)

    if (res.data.user) {
      useAuthStore.getState().setAuth(
        res.data.user,
        useAuthStore.getState().token!,
        useAuthStore.getState().refreshToken!,
      )
    }

    return res.data
  },

}