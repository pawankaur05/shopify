import { createContext, useContext, useState } from "react";
import api from "../services/Api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  // Save user and token after successful authentication
  const saveAuthData = (data) => {
    const receivedToken = data.token;
    const receivedUser = data.user;

    if (!receivedToken || !receivedUser) {
      throw new Error("Invalid authentication response");
    }

    localStorage.setItem("token", receivedToken);
    localStorage.setItem("user", JSON.stringify(receivedUser));

    setToken(receivedToken);
    setUser(receivedUser);
  };

  // Register user
  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);
  
    return response.data;
  };

  // Login user
 const login = async (credentials) => {
  console.log("Credentials being sent:", {
    email: credentials.email,
    passwordExists: !!credentials.password,
  });

  const response = await api.post("/auth/login", credentials);

  saveAuthData(response.data);

  return response.data;
};

  // Google login
  const googleLogin = async (credential) => {
    const response = await api.post("/auth/google", {
      credential
    });

    saveAuthData(response.data);

    return response.data;
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    register,
    login,
    googleLogin,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  return useContext(AuthContext);
};
