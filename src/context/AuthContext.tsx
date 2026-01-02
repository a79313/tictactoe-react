import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getMe, logout as apiLogout } from '../api/auth';

type Me = { _id: string; username: string };

type AuthCtx = {
  me: Me | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const user = await getMe();
    setMe(user);
    setLoading(false);
  };

  const logout = async () => {
    // 1) call backend logout
    const ok = await apiLogout();

    // 2) ALWAYS re-check cookie state
    await refresh();

    // If refresh still returns a user, cookie wasn't cleared => backend issue
    if (ok && me) {
      // NOTE: this means your /logout didn't actually clear the cookie
      // but we still show this so you can see it immediately
      console.error('Logout called but /me still returns a user -> cookie not removed.');
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(() => ({ me, loading, refresh, logout }), [me, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
