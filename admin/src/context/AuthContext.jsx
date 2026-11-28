// src/context/AuthContext.jsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import axiosInstance from "../lib/axios";

// 1. Create the Context
const AuthContext = createContext(null);

// 2. Define the Provider Component
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Use useCallback to prevent unnecessary re-renders during HMR
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await axiosInstance.post("/auth/refresh");
      if (data?.success && data?.user) {
        setUser(data.user);
        setIsSignedIn(true);
        return true; // <--- ADD THIS
      }
      setIsSignedIn(false);
      return false; // <--- ADD THIS
    } catch (error) {
      setIsSignedIn(false);
      return false;
    } finally {
      setIsLoaded(true);
    }
  }, []);
  const logout = () => {
    setUser(null);
    setIsSignedIn(false);
  };

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const value = {
    user,
    setUser,
    isLoaded,
    isSignedIn,
    setIsSignedIn,
    refreshUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 3. Define the Hook
export function useUser() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useUser must be used within an AuthProvider");
  }
  return context;
}
