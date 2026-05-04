import { useEffect, useMemo, useState } from "react";
import { api } from "../../shared/services/axios";
import type { AuthUser, MeResponse } from "../../shared/types/authTypes";
import { AuthContext } from "./authContextStore";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const checkAuth = async () => {
    try {
      const res = await api.get<MeResponse>("/me");
      setUser(res.data.user);
      return res.data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsInitialized(true);
    }
  };

  useEffect(() => {
    void checkAuth();
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: !!user,
      isAdmin: user?.role === "admin",
      isInitialized,
      setUser,
      checkAuth,
    }),
    [user, isInitialized],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
