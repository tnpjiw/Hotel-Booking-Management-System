import { createContext } from "react";
import type { AuthUser } from "../../shared/types/authTypes";

export type AuthContextValue = {
  user: AuthUser | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isInitialized: boolean;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
  checkAuth: () => Promise<AuthUser | null>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
