import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  apiRequest,
  clearStoredSession,
  getStoredSession,
  saveSession,
  subscribeSession,
} from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [entitlements, setEntitlements] = useState([]);
  const [loading, setLoading] = useState(
    () => Boolean(getStoredSession()?.access),
  );
  const [accountOpen, setAccountOpen] = useState(false);
  const hydrateStarted = useRef(false);

  const loadEntitlements = useCallback(async () => {
    const data = await apiRequest("/me/entitlements");
    const results = Array.isArray(data?.results) ? data.results : [];
    setEntitlements(results);
    return results;
  }, []);

  const hydrate = useCallback(async () => {
    if (!getStoredSession()?.access) {
      setLoading(false);
      return;
    }

    try {
      const profile = await apiRequest("/auth/me");
      setUser(profile);
      try {
        await loadEntitlements();
      } catch {}
    } catch {
      clearStoredSession();
      setUser(null);
      setEntitlements([]);
    } finally {
      setLoading(false);
    }
  }, [loadEntitlements]);

  useEffect(() => {
    if (hydrateStarted.current) return;
    hydrateStarted.current = true;
    hydrate();
  }, [hydrate]);

  useEffect(
    () =>
      subscribeSession((session) => {
        if (!session) {
          setUser(null);
          setEntitlements([]);
          setLoading(false);
        }
      }),
    [],
  );

  const login = useCallback(
    async (credentials) => {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: credentials,
        auth: false,
      });
      saveSession({ access: data.access, refresh: data.refresh });
      setUser(data.user);
      setAccountOpen(false);
      try {
        await loadEntitlements();
      } catch {}
      return data.user;
    },
    [loadEntitlements],
  );

  const register = useCallback(
    async (details) => {
      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: details,
        auth: false,
      });
      saveSession({ access: data.access, refresh: data.refresh });
      setUser(data.user);
      setAccountOpen(false);
      try {
        await loadEntitlements();
      } catch {}
      return data.user;
    },
    [loadEntitlements],
  );

  const logout = useCallback(async () => {
    const session = getStoredSession();
    try {
      if (session?.refresh) {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: { refresh: session.refresh },
        });
      }
    } catch {}
    clearStoredSession();
    setUser(null);
    setEntitlements([]);
    setAccountOpen(false);
  }, []);

  const refreshEntitlements = useCallback(async () => {
    if (!getStoredSession()?.access) {
      setEntitlements([]);
      return [];
    }
    return loadEntitlements();
  }, [loadEntitlements]);

  const openAccount = useCallback(() => setAccountOpen(true), []);
  const closeAccount = useCallback(() => setAccountOpen(false), []);

  const value = useMemo(
    () => ({
      user,
      entitlements,
      loading,
      accountOpen,
      login,
      register,
      logout,
      refreshEntitlements,
      openAccount,
      closeAccount,
    }),
    [
      user,
      entitlements,
      loading,
      accountOpen,
      login,
      register,
      logout,
      refreshEntitlements,
      openAccount,
      closeAccount,
    ],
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
