import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, clearSession, getStoredToken, getStoredUser, storeSession, UserProfile } from '../api';

interface AuthContextValue {
  user: UserProfile | null;
  demoUsers: UserProfile[];
  meta: any;
  loading: boolean;
  login: (username: string, password: string) => Promise<UserProfile>;
  switchDemoRole: (username: string) => Promise<UserProfile>;
  logout: () => void;
  refreshMeta: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(getStoredUser());
  const [demoUsers, setDemoUsers] = useState<UserProfile[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const refreshMeta = async () => {
    try {
      const m = await apiFetch('/api/meta');
      setMeta(m);
    } catch {
      // ignore when logged out
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const du = await apiFetch<{ users: UserProfile[] }>('/api/auth/demo-users');
        setDemoUsers(du.users);
      } catch {
        // ignore
      }
      if (getStoredToken()) {
        try {
          const me = await apiFetch<{ user: UserProfile }>('/api/auth/me');
          setUser(me.user);
          await refreshMeta();
        } catch {
          clearSession();
          setUser(null);
        }
      }
      setLoading(false);
    })();
  }, []);

  const login = async (username: string, password: string) => {
    const res = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    storeSession(res.token, res.user);
    setUser(res.user);
    await refreshMeta();
    return res.user;
  };

  const switchDemoRole = async (username: string) => {
    return login(username, 'password123');
  };

  const logout = () => {
    clearSession();
    setUser(null);
    setMeta(null);
  };

  return (
    <AuthContext.Provider value={{ user, demoUsers, meta, loading, login, switchDemoRole, logout, refreshMeta }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
