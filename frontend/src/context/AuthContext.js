import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

const USE_LOCAL = process.env.REACT_APP_USE_LOCAL_AUTH === "true";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("studyai_user");
    const token = localStorage.getItem("studyai_token");
    if (stored && token) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    if (USE_LOCAL) {
      const res = await authAPI.login({ email, password });
      const { uid, display_name, token } = res.data.data;
      const userData = { uid, email, display_name };
      localStorage.setItem("studyai_token", token);
      localStorage.setItem("studyai_user", JSON.stringify(userData));
      setUser(userData);
      return userData;
    }
    // Firebase client login
    const { getAuth, signInWithEmailAndPassword } = await import("firebase/auth");
    const auth = getAuth();
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const token = await cred.user.getIdToken();
    const userData = {
      uid: cred.user.uid,
      email: cred.user.email,
      display_name: cred.user.displayName || email.split("@")[0],
    };
    localStorage.setItem("studyai_token", token);
    localStorage.setItem("studyai_user", JSON.stringify(userData));
    setUser(userData);
    return userData;
  }, []);

  const register = useCallback(async (email, password, displayName) => {
    const res = await authAPI.register({ email, password, display_name: displayName });
    if (USE_LOCAL) {
      const { uid, token } = res.data.data;
      const userData = { uid, email, display_name: displayName };
      localStorage.setItem("studyai_token", token);
      localStorage.setItem("studyai_user", JSON.stringify(userData));
      setUser(userData);
      return userData;
    }
    return res.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("studyai_token");
    localStorage.removeItem("studyai_user");
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      localStorage.setItem("studyai_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
