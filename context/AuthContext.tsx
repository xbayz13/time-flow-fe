"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, options?: { bufferMinutes?: number; timezone?: string }) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    const t = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!t) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await api.user.profile();
      setUser(profile);
      setToken(t);
    } catch {
      // Token invalid / user deleted / server error → clear agar bisa login ulang
      localStorage.removeItem("token");
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.auth.signIn({ email, password });
    localStorage.setItem("token", res.token);
    setToken(res.token);
    try {
      const profile = await api.user.profile(res.token);
      setUser(profile);
    } catch {
      setUser({
        id: res.id,
        email: res.email,
        bufferMinutes: 15,
        timezone: "Asia/Jakarta",
        sleepStart: "22:00",
        aiAccessEnabled: true,
        aiAccessExpiresAt: null,
        aiAccessPermanent: true,
      });
    }
  };

  const register = async (
    email: string,
    password: string,
    options?: { bufferMinutes?: number; timezone?: string }
  ) => {
    const res = await api.auth.register({ email, password, ...options });
    localStorage.setItem("token", res.token);
    setToken(res.token);
    try {
      const profile = await api.user.profile(res.token);
      setUser(profile);
    } catch {
      setUser({
        id: res.id,
        email: res.email,
        bufferMinutes: options?.bufferMinutes ?? 15,
        timezone: options?.timezone ?? "Asia/Jakarta",
        sleepStart: "22:00",
        aiAccessEnabled: true,
        aiAccessExpiresAt: null,
        aiAccessPermanent: true,
      });
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshProfile: loadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
