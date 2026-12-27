import { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { api } from '../lib/api';
import type { AuthTokenResponse } from '../types/api';

const STORAGE_ACCESS = 'smpmuh9ngemplak_access_token';
const STORAGE_REFRESH = 'smpmuh9ngemplak_refresh_token';
const STORAGE_USER = 'smpmuh9ngemplak_user';

type StoredUser = AuthTokenResponse['user'];

interface AuthContextValue {
  accessToken: string | null;
  user: StoredUser | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAccess: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_USER);
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_ACCESS);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<StoredUser | null>(() => readStoredUser());

  const login = useCallback(async (username: string, password: string) => {
    const res = await api.login(username, password);
    localStorage.setItem(STORAGE_ACCESS, res.access);
    localStorage.setItem(STORAGE_REFRESH, res.refresh);
    localStorage.setItem(STORAGE_USER, JSON.stringify(res.user));
    setAccessToken(res.access);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_ACCESS);
      localStorage.removeItem(STORAGE_REFRESH);
      localStorage.removeItem(STORAGE_USER);
    } catch {
      // ignore storage failure
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshAccess = useCallback(async () => {
    const refresh = localStorage.getItem(STORAGE_REFRESH);
    if (!refresh) {
      logout();
      return null;
    }
    try {
      const res = await api.refreshToken(refresh);
      localStorage.setItem(STORAGE_ACCESS, res.access);
      setAccessToken(res.access);
      return res.access;
    } catch {
      logout();
      return null;
    }
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        user,
        isAuthenticated: Boolean(accessToken && user),
        login,
        logout,
        refreshAccess,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  return ctx;
}
