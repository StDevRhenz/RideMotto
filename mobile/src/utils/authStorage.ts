import AsyncStorage from "@react-native-async-storage/async-storage";

export const hasToken = async (): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem("token");
    const exists = !!token;
    console.log("Token exists:", exists);
    return exists;
  } catch (error) {
    console.error("Error checking token:", error);
    return false;
  }
};

export const saveUserSession = async (user: any) => {
  try {
    const u = user.user || user;

    const sessionData: [string, string][] = [
      ["token", u.token ?? ""],
      ["refreshToken", u.refreshToken ?? ""],
      ["userRole", u.role ?? ""],
      ["userId", u.user_id?.toString() ?? ""],
      ["username", u.username ?? ""],
      ["firstname", u.firstname ?? ""],
      ["lastname", u.lastname ?? ""],
      ["userEmail", u.email ?? ""],
      ["phone", u.phone ?? ""],
      ["address", u.address ?? ""],
      ["specialty", u.specialty ?? ""],
      ["image_url", u.image_url ?? ""],
    ];

    await AsyncStorage.multiSet(sessionData);
    console.log("User session saved:", u);
  } catch (error) {
    console.error("Error saving user session:", error);
  }
};


export const getUserSession = async () => {
  try {
    const keys = [
      "userId",
      "username",
      "firstname",
      "lastname",
      "userEmail",
      "userRole",
      "token",
      "refreshToken",
      "phone",
      "address",
      "specialty",
      "image_url",
    ];

    const data = await AsyncStorage.multiGet(keys);
    const session: Record<string, string> = {};

    data.forEach(([key, value]) => {
      if (value !== null) session[key] = value;
    });

    if (!session.token) return null;

    return session;
  } catch (error) {
    console.error("Error fetching user session:", error);
    return null;
  }
};


export const removeUserSession = async () => {
  try {
    await AsyncStorage.multiRemove([
      "token",
      "refreshToken",
      "userRole",
      "userId",
      "username",
      "firstname",
      "lastname",
      "userEmail",
      "phone",
      "address",
      "specialty",
      "image_url",
    ]);
    console.log("User session removed successfully");
  } catch (error) {
    console.error("Error removing user session:", error);
  }
};

