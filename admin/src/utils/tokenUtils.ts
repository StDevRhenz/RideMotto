const TOKEN_KEY = "auth_token";
const REFRESH_TOKEN_KEY = "auth_refresh_token";

export const tokenUtils = {

  // ACCESS TOKEN ----
  saveToken: (token: string) => 
    localStorage.setItem(TOKEN_KEY, token),
  
  getToken: () => 
    localStorage.getItem(TOKEN_KEY),
  
  removeToken: () => 
    localStorage.removeItem(TOKEN_KEY),

  // REFRESH TOKEN ----
  saveRefreshToken: (refreshToken: string) => 
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken),
  
  getRefreshToken: () => 
    localStorage.getItem(REFRESH_TOKEN_KEY),
  
  removeRefreshToken: () => 
    localStorage.removeItem(REFRESH_TOKEN_KEY),

  // HELPERS ----
  // Clear lahat on logout
  clearAll: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },

  // Check if may token (for ProtectedRoute)
  isAuthenticated: (): boolean => 
    !!localStorage.getItem(TOKEN_KEY),
};

// example for every Routes
// // After login — save lahat
// tokenUtils.saveToken(token);
// tokenUtils.saveRefreshToken(refreshToken);

// // Check if logged in — sa ProtectedRoute
// tokenUtils.isAuthenticated(); // true or false

// // Logout — clear lahat
// tokenUtils.clearAll();