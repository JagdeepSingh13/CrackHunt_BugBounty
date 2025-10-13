import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { authAPI } from "./services/api";

const AuthContext = createContext();

// Configure axios defaults
axios.defaults.baseURL =
  process.env.REACT_APP_API_URL || "http://localhost:8000/api";
axios.defaults.withCredentials = true; // Enable cookies for CSRF tokens

// Track if we're currently fetching CSRF token to prevent infinite loop
let isFetchingCSRF = false;

// Add CSRF token to requests
axios.interceptors.request.use(
  async (config) => {
    // Skip CSRF for exempt routes (auth routes and CSRF token endpoint)
    if (
      config.url?.includes("/auth/") ||
      config.url?.includes("/csrf-token") ||
      isFetchingCSRF
    ) {
      // Prevent infinite loop
      console.log(`Skipping CSRF for: ${config.url}`);
      return config;
    }

    // For other requests, get CSRF token and add to headers
    try {
      isFetchingCSRF = true;
      const csrfResponse = await axios.get("/csrf-token");
      const csrfToken = csrfResponse.headers["x-csrf-token"];
      if (csrfToken) {
        config.headers["X-CSRF-Token"] = csrfToken;
        console.log(`Added CSRF token to: ${config.url}`);
      }
    } catch (error) {
      console.error("Failed to get CSRF token:", error);
    } finally {
      isFetchingCSRF = false;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get CSRF token
  const getCSRFToken = async () => {
    try {
      await axios.get("/csrf-token");
    } catch (error) {
      console.error("Failed to get CSRF token:", error);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (token) {
        try {
          // Verify token and get user info
          const response = await axios.get("/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.data.success) {
            setUser(response.data.data.user);
          } else {
            // Token invalid, try refresh
            if (refreshToken) {
              await refreshAccessToken();
            } else {
              clearAuth();
            }
          }
        } catch (error) {
          if (process.env.NODE_ENV === "development") {
            console.error("Auth initialization error:", error);
          }
          if (refreshToken) {
            await refreshAccessToken();
          } else {
            clearAuth();
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const refreshAccessToken = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) throw new Error("No refresh token");

      const response = await axios.post("/auth/refresh", {
        refreshToken,
      });

      if (response.data.success) {
        const { accessToken } = response.data.data;
        localStorage.setItem("accessToken", accessToken);

        // Get user info with new token
        const userResponse = await axios.get("/auth/me", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (userResponse.data.success) {
          setUser(userResponse.data.data.user);
        }
      } else {
        throw new Error("Token refresh failed");
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Token refresh error:", error);
      }
      clearAuth();
    }
  };

  const login = async (email, password) => {
    try {
      // const response = await axios.post("/auth/login", {
      //   email,
      //   password,
      // });
      const response = await authAPI.login(email, password);

      if (response.data.success) {
        const {
          user: userData,
          accessToken,
          refreshToken,
        } = response.data.data;

        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);

        setUser(userData);
        return { success: true, user: userData };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Login error:", error);
      }
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const register = async (username, email, password, name) => {
    try {
      // const response = await axios.post("/auth/register", {
      //   username,
      //   email,
      //   password,
      //   name
      // });
      const response = await authAPI.register(username, email, password, name);

      if (response.data.success) {
        const {
          user: userData,
          accessToken,
          refreshToken,
        } = response.data.data;

        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);

        setUser(userData);
        return { success: true, user: userData };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Registration error:", error);
      }
      return {
        success: false,
        message: error.response?.data?.message || "Registration failed",
      };
    }
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (token) {
        await axios.post(
          "/auth/logout",
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Logout error:", error);
      }
    } finally {
      clearAuth();
    }
  };

  const clearAuth = () => {
    setUser(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("loggedInUser");
  };

  const isAdmin = () => {
    return user?.role === "admin";
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin,
        getAuthHeaders,
        refreshAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
