import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from '@env';

export const apiFetch = async (endpoint: string, options: RequestInit = {} ) => {
  try {
    //  1. Get token from AsyncStorage
    const token = await AsyncStorage.getItem("token");

    //  2. Merge headers
    const headers = {
      "Content-Type": "application/json",      
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    // 3. Make the actual fetch call
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    //  4. Check if response is okay (status 200-299)
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Network response was not ok");
    }

    //  5. Parse JSON response
    return await response.json();

  } catch (error) {
    //  6. Catch network or parsing errors
    console.error("Fetch error:", error);
    throw error;
  }
};
