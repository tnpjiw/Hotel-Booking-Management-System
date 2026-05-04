import { useContext } from "react";
import { AuthContext } from "../../app/providers/authContextStore";

export const useAuthContext = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }

  return context;
};
