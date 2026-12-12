import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import * as authApi from "../api/authApi";
import { getTokenUser } from "../utils/token";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("access_token");
    return getTokenUser(token);
  });

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (token && !getTokenUser(token)) {
      localStorage.removeItem("access_token");
    }
  }, []);

  const login = async (credentials) => {
    const response = await authApi.login(credentials);

    const token = response.access_token;
    const authenticatedUser = getTokenUser(token);

    if (!authenticatedUser) {
      throw new Error("Invalid authentication token");
    }

    localStorage.setItem("access_token", token);

    setUser(authenticatedUser);

    return authenticatedUser;
  };

  const register = async (userData) => {
    return await authApi.register(userData);
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "ADMIN",
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
};