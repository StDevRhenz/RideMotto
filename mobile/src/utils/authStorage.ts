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
    // Handle nested "user" object from backend response
    const u = user.user || user;

    console.log("Session user data before save:", JSON.stringify(u, null, 2));

    await AsyncStorage.multiSet([
      ["token", u.token || ""],
      ["refreshToken", u.refreshToken || ""],
      ["userRole", u.role || ""],
      ["userId", u.user_id ? u.user_id.toString() : ""],
      ["userName", u.userName || ""],
      ["userEmail", u.email || ""],
      ["firstname", u.firstname || ""],
      ["lastname", u.lastname || ""],
    ]);

    console.log("User session saved:", u);
  } catch (error) {
    console.error("Error saving user session:", error);
  }
};


export const getUserSession = async () => {
  try {
    const data = await AsyncStorage.multiGet([
      "userId",
      "userName",
      "firstname",
      "lastname",
      "userEmail",
      "userRole",
      "token",
      "refreshToken",
    ]);

    const session: Record<string, string> = {};
    data.forEach(([key, value]) => {
      if (value !== null) session[key] = value;
    });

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
      "userName",
      "firstname",
      "lastname",
      "userEmail",
    ]);
    console.log("User session removed successfully");
  } catch (error) {
    console.error("Error removing user session:", error);
  }
};

