import AsyncStorage from "@react-native-async-storage/async-storage";
import IP_ADDRESS from "./IpAddress";  // ⬅ import the auto IP

const BASE_URL = `${IP_ADDRESS}/api`;

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {

  // console.log("API Fetch called with endpoint:", endpoint);
  // console.log("Full URL:", `${BASE_URL}${endpoint}`);
  
  try {
    const token = await AsyncStorage.getItem("token");

    const headers = {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Network response was not ok");
    }

    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
};
