import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, KeyRound, Mail, User } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { resolveSafeRedirectPath } from "../utils/formatters.js";

export const RegisterPage = () => {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromLocation = location.state?.from;
  const fromPath = resolveSafeRedirectPath(fromLocation, "/stories");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={fromPath} replace />;
  }

  const validate = () => {
    const errors = {};
    if (!name.trim()) {
      errors.name = "Name is required.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "A valid email address is required.";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters long.";
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate(fromPath, { replace: true });
    } catch (err) {
      setFieldErrors(err.errors || {});
      setFormError(err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-line bg-white/85 shadow-sm lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-sand p-8 text-ink sm:p-10 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
              Reader Account
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight">
              Curate your Creole reading list.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Create a free KreolCulture reader account to bookmark feature
              stories, essays, and recipes from across the Creole world.
            </p>
          </div>

          <div className="mt-8 border-t border-line pt-5 text-xs text-muted">
            Already have an account?{" "}
            <Link
              to="/login"
              state={{ from: fromLocation }}
              className="font-semibold text-teal hover:underline"
            >
              Sign in here
            </Link>
          </div>
        </div>

        <div className="p-8 sm:p-10 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-ink">
            Create Account
          </h2>
          <p className="mt-1 text-sm text-muted">
            Join readers across the Caribbean, Indian Ocean, and diaspora.
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-terracotta/35 bg-terracotta/10 px-4 py-3 text-sm text-terracotta"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Maya Laurent"
                  className="w-full rounded-xl border border-line bg-ivory/70 py-2.5 pr-4 pl-10 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                />
              </div>
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-terracotta">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maya@example.com"
                  className="w-full rounded-xl border border-line bg-ivory/70 py-2.5 pr-4 pl-10 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-terracotta">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Password (min 6 characters)
              </label>
              <div className="relative mt-1.5">
                <KeyRound
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-line bg-ivory/70 py-2.5 pr-11 pl-10 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-muted hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-terracotta">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Confirm Password
              </label>
              <div className="relative mt-1.5">
                <KeyRound
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="reg-confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className="w-full rounded-xl border border-line bg-ivory/70 py-2.5 pr-4 pl-10 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                />
              </div>
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-terracotta">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-widest text-ivory transition hover:bg-terracotta disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
