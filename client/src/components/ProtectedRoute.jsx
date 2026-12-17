import { Link, Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { LoadingState } from "./StatusFeedback.jsx";

export const ProtectedRoute = ({ children, requireEditor = false }) => {
  const { loading, isAuthenticated, isEditor } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <LoadingState message="Verifying your session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requireEditor && !isEditor) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-terracotta/30 bg-white/80 p-8 text-center shadow-sm">
          <ShieldAlert
            className="mx-auto h-10 w-10 text-terracotta"
            aria-hidden="true"
          />
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">
            Editor Access Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Your account does not have editorial permissions to open the Editor
            Desk.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
};
