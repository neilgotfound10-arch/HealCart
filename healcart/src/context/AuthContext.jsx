import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("healcart_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!token) return;
      setLoading(true);
      try {
        const res = await api.get("/api/profile/me");
        if (!active) return;
        if (res.data?.ok) setUser(res.data.user);
        else setUser(null);
      } catch {
        if (!active) return;
        setUser(null);
        setToken(null);
        localStorage.removeItem("healcart_token");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      async signup({ name, email, password }) {
        setLoading(true);
        try {
          const res = await api.post("/api/auth/signup", { name, email, password });
          if (!res.data?.ok) throw new Error(res.data?.error || "Signup failed");
          localStorage.setItem("healcart_token", res.data.token);
          setToken(res.data.token);
          setUser(res.data.user);
        } finally {
          setLoading(false);
        }
      },
      async login({ email, password }) {
        setLoading(true);
        try {
          const res = await api.post("/api/auth/login", { email, password });
          if (!res.data?.ok) throw new Error(res.data?.error || "Login failed");
          localStorage.setItem("healcart_token", res.data.token);
          setToken(res.data.token);
          setUser(res.data.user);
        } finally {
          setLoading(false);
        }
      },
      logout() {
        localStorage.removeItem("healcart_token");
        setToken(null);
        setUser(null);
      },
      async refreshProfile() {
        if (!token) return;
        const res = await api.get("/api/profile/me");
        if (res.data?.ok) setUser(res.data.user);
      },
      async updateHealthData(healthData) {
        const res = await api.put("/api/profile", { healthData });
        if (res.data?.ok) {
          const me = await api.get("/api/profile/me");
          if (me.data?.ok) setUser(me.data.user);
        }
      },
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

