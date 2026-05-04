import { Navigate } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";

interface Props {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

const ProtectedRoute = ({ children, requireAdmin = false }: Props) => {
  const { isLoggedIn, isAdmin, isInitialized } = useAuthContext();

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#261A0D] text-[#D4A03D]">
        Loading...
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;