import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../utils/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profileData = await api.get("/api/profile");
      setUser(profileData);
      setError(null);
    } catch (err) {
      // Token expired or invalid
      setUser(null);
      localStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }

    // Listener for auto logout triggers (like 401s in api.js)
    const handleAuthChanged = () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setUser(null);
      } else {
        fetchProfile();
      }
    };

    window.addEventListener("auth-changed", handleAuthChanged);
    return () => {
      window.removeEventListener("auth-changed", handleAuthChanged);
    };
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const data = await api.post("/api/auth/login", { email, password });
      localStorage.setItem("token", data.access_token);
      await fetchProfile();
      return true;
    } catch (err) {
      setError(err.message || "Login failed");
      throw err;
    }
  };

  const signup = async (email, password) => {
    setError(null);
    try {
      const data = await api.post("/api/auth/signup", { email, password });
      localStorage.setItem("token", data.access_token);
      await fetchProfile();
      return true;
    } catch (err) {
      setError(err.message || "Signup failed");
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    window.location.href = "/";
  };

  const updateOnboarding = async (onboardingData) => {
    try {
      const updatedProfile = await api.post("/api/profile/onboard", onboardingData);
      setUser((prev) => ({
        ...prev,
        profile: updatedProfile,
      }));
      return updatedProfile;
    } catch (err) {
      setError(err.message || "Onboarding update failed");
      throw err;
    }
  };

  const simulateSubscription = async (planName, status = "active") => {
    try {
      const result = await api.post("/api/payment/simulate-success", {
        plan_name: planName,
        status: status,
      });
      // Refresh profile state
      await fetchProfile();
      return result;
    } catch (err) {
      setError(err.message || "Subscription upgrade failed");
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        updateOnboarding,
        simulateSubscription,
        refreshProfile: fetchProfile,
        setError,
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
