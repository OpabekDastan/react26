import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { PageLoader } from "../ui/Loader.jsx";

// layout route: children render only for logged-in users (optionally of one role)
export function ProtectedRoute({ role }) {
  const { initialized, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!initialized) return <PageLoader />; // the saved session is still being checked

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}

// login / signup pages are not needed after login
export function GuestOnlyRoute() {
  const { initialized, isAuthenticated } = useAuth();
  const location = useLocation();
  if (!initialized) return <PageLoader />;
  if (isAuthenticated) {
    return <Navigate to={location.state?.from || "/dashboard"} replace />;
  }
  return <Outlet />;
}
