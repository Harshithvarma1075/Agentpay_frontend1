import { createContext, useContext, useState, useCallback } from "react";
import toast from "react-hot-toast";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("agentpay_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email, password) => {
    const res = await axiosClient.post("/api/auth/login", { email, password });
    const { token, user: loggedInUser } = res.data.data;
    localStorage.setItem("agentpay_token", token);
    localStorage.setItem("agentpay_user", JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    toast.success(`Welcome back, ${loggedInUser.name.split(" ")[0]}`);
    return loggedInUser;
  }, []);

  const register = useCallback(async (name, email, password, role = "user") => {
    const res = await axiosClient.post("/api/auth/register", { name, email, password, role });
    const { token, user: newUser } = res.data.data;
    localStorage.setItem("agentpay_token", token);
    localStorage.setItem("agentpay_user", JSON.stringify(newUser));
    setUser(newUser);
    if (newUser.admin_request_status === "approved") {
      toast.success("Initial super admin created");
    } else {
      toast.success(role === "admin" ? "Admin access request submitted" : "Account created");
    }
    return newUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("agentpay_token");
    localStorage.removeItem("agentpay_user");
    setUser(null);
    toast.success("Logged out");
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
