import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loading } from "../components/ui";

export default function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading label="Loading your account…" />;
  if (user) return <Navigate to="/" replace />;
  return <Outlet />;
}
