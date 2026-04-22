import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setAuthToken } from "../api/client.js";

const AuthContext = createContext(null);

const ACCESS = "gradeflow_access";
const REFRESH = "gradeflow_refresh";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  const applySession = useCallback((access, refresh, u) => {
    localStorage.setItem(ACCESS, access);
    if (refresh) localStorage.setItem(REFRESH, refresh);
    setAuthToken(access);
    setUser(u);
  }, []);

  useEffect(() => {
    const access = localStorage.getItem(ACCESS);
    const refresh = localStorage.getItem(REFRESH);
    if (!access) {
      setBootstrapping(false);
      return;
    }
    setAuthToken(access);
    api
      .get("/me")
      .then((res) => {
        setUser(res.data);
      })
      .catch(async () => {
        if (!refresh) {
          localStorage.removeItem(ACCESS);
          setAuthToken(null);
          setBootstrapping(false);
          return;
        }
        try {
          const { data } = await api.post("/auth/refresh", {}, {
            headers: { Authorization: `Bearer ${refresh}` },
          });
          localStorage.setItem(ACCESS, data.access_token);
          setAuthToken(data.access_token);
          const me = await api.get("/me");
          setUser(me.data);
        } catch {
          localStorage.removeItem(ACCESS);
          localStorage.removeItem(REFRESH);
          setAuthToken(null);
        } finally {
          setBootstrapping(false);
        }
      })
      .finally(() => setBootstrapping(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    applySession(data.access_token, data.refresh_token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    applySession(data.access_token, data.refresh_token, data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
    setAuthToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      bootstrapping,
      login,
      register,
      logout,
      isTeacher: user?.role === "teacher",
      isParent:  user?.role === "parent",
      isStudent: user?.role === "student",
    }),
    [user, bootstrapping, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
