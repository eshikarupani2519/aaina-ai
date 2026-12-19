import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../services/authService";
import { tokenStore } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => tokenStore.get());
  const [initializing, setInitializing] = useState(Boolean(tokenStore.get()));

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (!tokenStore.get()) {
        setInitializing(false);
        return;
      }
      try {
        const me = await authService.getCurrentUser();
        if (active) setUser(me);
      } catch {
        tokenStore.clear();
        if (active) setUser(null);
      } finally {
        if (active) setInitializing(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => {
    const applyAuth = (data) => {
      const nextUser = data?.user ?? (data?.id ? data : null);
      setUser(nextUser);
      setToken(tokenStore.get());
      return data;
    };

    return {
      user,
      token,
      initializing,
      isAuthenticated: Boolean(user && tokenStore.get()),
      async register(payload) {
        return applyAuth(await authService.register(payload));
      },
      async login(payload) {
        return applyAuth(await authService.login(payload));
      },
      async logout() {
        await authService.logout();
        setUser(null);
        setToken(null);
      },
    };
  }, [user, token, initializing]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
