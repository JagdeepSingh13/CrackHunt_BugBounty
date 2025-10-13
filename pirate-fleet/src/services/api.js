import axios from "axios";

// Configure axios defaults
const api = axios.create({
  baseURL:
    process.env.REACT_APP_API_URL ||
    // "https://crackhunt-2025-2.onrender.com/api",
    "http://localhost:8000/api",
  timeout: 10000,
  withCredentials: true, // Enable cookies for CSRF tokens
});

// Helper function to get CSRF token from cookie
const getCsrfToken = () => {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
  return match ? match[1] : null;
};

// Request interceptor to add auth token and CSRF token
api.interceptors.request.use(
  async (config) => {
    // Add auth token
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add CSRF token for state-changing methods (skip auth routes)
    if (
      ["post", "put", "patch", "delete"].includes(
        config.method?.toLowerCase()
      ) &&
      !config.url.includes("/auth/")
    ) {
      let csrfToken = getCsrfToken();

      // If no CSRF token exists, fetch one first
      if (!csrfToken && !config.url.includes("/csrf-token")) {
        try {
          await axios.get(`${config.baseURL}/csrf-token`, {
            withCredentials: true,
          });
          csrfToken = getCsrfToken();
        } catch (error) {
          if (process.env.NODE_ENV === "development") {
            console.error("Failed to fetch CSRF token:", error);
          }
        }
      }

      if (csrfToken) {
        config.headers["X-CSRF-Token"] = csrfToken;
        console.log(`Added CSRF token to API request: ${config.url}`);
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Prevent infinite refresh loops - max 2 retries
    if (!originalRequest._retryCount) {
      originalRequest._retryCount = 0;
    }

    if (error.response?.status === 401 && originalRequest._retryCount < 2) {
      originalRequest._retryCount += 1;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (refreshToken) {
          // Use absolute URL with baseURL for refresh endpoint
          const baseURL =
            process.env.REACT_APP_API_URL || "http://localhost:8000/api";
          const response = await axios.post(`${baseURL}/auth/refresh`, {
            refreshToken,
          });

          if (response.data.success) {
            const { accessToken, refreshToken: newRefreshToken } =
              response.data.data;
            localStorage.setItem("accessToken", accessToken);

            // Update refresh token if rotated
            if (newRefreshToken) {
              localStorage.setItem("refreshToken", newRefreshToken);
            }

            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        // Only log in development
        if (process.env.NODE_ENV === "development") {
          console.error("Token refresh failed:", refreshError);
        }

        // Clear tokens and redirect to login
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userRole");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    // If max retries exceeded or non-401 error, clear auth and redirect
    if (error.response?.status === 401 && originalRequest._retryCount >= 2) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("userRole");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

// Game API functions
export const gameAPI = {
  // Get all levels
  getLevels: () => api.get("/levels"),

  // Start a level
  startLevel: (levelId) => api.post(`/game/start/${levelId}`),

  // Complete a level
  completeLevel: (levelId, completionTime, gameData = {}) =>
    api.post(`/game/complete/${levelId}`, { completionTime, gameData }),

  // Get next level
  getNextLevel: () => api.get("/game/next-level"),

  // Get user progress
  getUserProgress: () => api.get("/user/progress"),

  // Update score (legacy endpoint)
  updateScore: (levelId, completionTime) =>
    api.patch("/user/score", {
      level_completed: levelId,
      completion_time: completionTime,
    }),
};

// Leaderboard API functions
export const leaderboardAPI = {
  // Get public leaderboard
  getLeaderboard: (limit = 50, offset = 0) =>
    api.get(`/leaderboard?limit=${limit}&offset=${offset}`),

  // Admin: Get all users
  getAllUsers: () => api.get("/admin/users"),

  // Admin: Toggle user visibility
  toggleUserVisibility: (userId, visible) =>
    api.patch(`/admin/users/${userId}/visibility`, { visible }),

  // Admin: Remove user
  removeUser: (userId) => api.delete(`/admin/users/${userId}`),

  // Admin: Restore user
  restoreUser: (userId) => api.patch(`/admin/users/${userId}/restore`),

  // Admin: Reset user progress
  resetUserProgress: (userId) => api.delete(`/admin/users/${userId}/progress`),

  // Admin: Toggle level lock
  toggleLevelLock: (levelId, isLocked) =>
    api.patch(`/admin/levels/${levelId}/lock`, { isLocked }),
};

// Auth API functions
export const authAPI = {
  // Login
  login: (email, password) => api.post("/auth/login", { email, password }),

  // Register
  register: (username, email, password, name) =>
    api.post("/auth/register", { username, email, password, name }),

  // Logout
  logout: () => api.post("/auth/logout"),

  // Refresh token
  //  no body required — cookie sent automatically
  refreshToken: (refreshToken) => api.post("/auth/refresh"),

  // Get current user
  getCurrentUser: () => api.get("/auth/me"),
};

export default api;
