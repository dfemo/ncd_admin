"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, AUTH_EXPIRED_EVENT, tokenStore } from "./api";
import type { AuthResponse, Me } from "./types";

type AuthState = {
  user: Me | null;
  loading: boolean;
  signIn: (res: AuthResponse) => void;
  signOut: () => void;
  refresh: () => Promise<Me | null>;
  setUser: (u: Me) => void;
};

const AuthContext = createContext<AuthState | null>(null);

async function fetchMe(): Promise<Me | null> {
  if (!tokenStore.get()) return null;
  try {
    return await api<Me>("/api/auth/me");
  } catch {
    tokenStore.clear();
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUserState] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchMe().then((me) => {
      if (cancelled) return;
      setUserState(me);
      setLoading(false);
    });
    // The API client signals an expired/invalid token; the layouts then redirect to /login.
    const onExpired = () => setUserState(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
    };
  }, []);

  const refresh = useCallback(async () => {
    const me = await fetchMe();
    setUserState(me);
    return me;
  }, []);

  const value = useMemo<AuthState>(() => ({
    user,
    loading,
    refresh,
    setUser: setUserState,
    signIn: (res) => {
      tokenStore.set(res.token);
      setUserState(res.user);
    },
    signOut: () => {
      tokenStore.clear();
      setUserState(null);
      router.replace("/login");
    },
  }), [user, loading, refresh, router]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
