import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../utils/AuthContext";

// ── Protected Route ───────────────────────────────────────────────────────────
// Redirects to login if not signed in
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isLoggedIn, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

// ── Business Route ────────────────────────────────────────────────────────────
// Redirects to business onboarding if no business set up
export function BusinessRoute({ children }: { children: ReactNode }) {
  const { isLoggedIn, hasBusiness, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasBusiness) {
    return <Navigate to="/business/onboarding" replace />;
  }

  return <>{children}</>;
}