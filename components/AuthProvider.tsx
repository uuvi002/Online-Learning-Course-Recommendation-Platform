"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: string;
  skills: string[];
  goalSkills: string[];
}

interface AuthCtx {
  user: PublicUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>({
  user: null,
  token: null,
  loading: true,
  login: async () => null,
  register: async () => null,
  logout: () => {},
  refresh: async () => {},
});

export function useAuth() {
  return useContext(Ctx);
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem("lh_token");
    if (t) setToken(t);
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    const t = localStorage.getItem("lh_token");
    if (!t) {
      setUser(null);
      return;
    }
    try {
      const res = await fetch("/api/auth", { headers: { Authorization: `Bearer ${t}` } });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(t);
      } else {
        localStorage.removeItem("lh_token");
        setUser(null);
        setToken(null);
      }
    } catch {
      // offline-tolerant
    }
  }, []);

  useEffect(() => {
    if (token) refresh();
    else setLoading(false);
  }, [token, refresh]);

  const login = async (email: string, password: string) => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return data.error || "Login failed";
    localStorage.setItem("lh_token", data.token);
    setToken(data.token);
    setUser(data.user);
    return null;
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) return data.error || "Registration failed";
    localStorage.setItem("lh_token", data.token);
    setToken(data.token);
    setUser(data.user);
    return null;
  };

  const logout = () => {
    fetch("/api/auth", { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    localStorage.removeItem("lh_token");
    setToken(null);
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, token, loading, login, register, logout, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
