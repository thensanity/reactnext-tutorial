"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, ApiError, type ApiUser, type AuthTokens } from "@/lib/api";

const ACCESS_KEY = "tutorial_access_token";
const REFRESH_KEY = "tutorial_refresh_token";

type AuthContextValue = {
  user: ApiUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function persistTokens(tokens: AuthTokens) {
  window.localStorage.setItem(ACCESS_KEY, tokens.access_token);
  window.localStorage.setItem(REFRESH_KEY, tokens.refresh_token);
}

function clearTokens() {
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((tokens: AuthTokens) => {
    persistTokens(tokens);
    setToken(tokens.access_token);
    setUser(tokens.user);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const access = window.localStorage.getItem(ACCESS_KEY);
      const refresh = window.localStorage.getItem(REFRESH_KEY);

      if (!access && !refresh) {
        if (!cancelled) setLoading(false);
        return;
      }

      try {
        if (access) {
          const me = await api.me(access);
          if (!cancelled) {
            setToken(access);
            setUser(me);
          }
          return;
        }
      } catch (err) {
        if (!(err instanceof ApiError) || err.status !== 401 || !refresh) {
          clearTokens();
          if (!cancelled) {
            setToken(null);
            setUser(null);
          }
          return;
        }
      }

      // Access missing/expired — try refresh token
      if (refresh) {
        try {
          const tokens = await api.refresh(refresh);
          if (!cancelled) applySession(tokens);
          return;
        } catch {
          clearTokens();
          if (!cancelled) {
            setToken(null);
            setUser(null);
          }
        }
      }
    }

    void restoreSession().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [applySession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await api.login({ email, password });
      applySession(result);
    },
    [applySession],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await api.register({ name, email, password });
      applySession(result);
    },
    [applySession],
  );

  const logout = useCallback(() => {
    clearTokens();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
