import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchMe, loginUser, registerUser, type User } from "../api/auth";
import { tokenStorage } from "../lib/token";
import type { LoginValues, RegisterValues } from "../schemas/auth";

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (v: LoginValues) => Promise<void>;
  register: (v: RegisterValues) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(tokenStorage.get());
  const [loading, setLoading] = useState(!!tokenStorage.get());

  // Restore the session from a saved token
  useEffect(() => {
    const saved = tokenStorage.get();
    if (!saved) return;
    fetchMe(saved)
      .then(setUser)
      .catch(() => {
        tokenStorage.clear();
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const startSession = useCallback((u: User, t: string, remember: boolean) => {
    tokenStorage.set(t, remember);
    setToken(t);
    setUser(u);
  }, []);

  const login = useCallback(async (v: LoginValues) => {
    const res = await loginUser(v);
    startSession(res.user, res.token, v.rememberMe);
  }, [startSession]);

  const register = useCallback(async (v: RegisterValues) => {
    const res = await registerUser(v);
    startSession(res.user, res.token, true); // a new account stays logged in on this device
  }, [startSession]);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
