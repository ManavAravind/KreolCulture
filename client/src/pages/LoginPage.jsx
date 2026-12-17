import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { resolveSafeRedirectPath } from "../utils/formatters.js";

export const LoginPage = () => {
  const { isAuthenticated, isEditor, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromLocation = location.state?.from;
  const fromPath = fromLocation
    ? resolveSafeRedirectPath(fromLocation, null)
    : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return (
      <Navigate
        to={fromPath || (isEditor ? "/admin" : "/")}
        replace
      />
    );
  }

  const validate = () => {
    const errors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (!password) {
      errors.password = "Password is required.";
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
      const signedInUser = await login({
        email: email.trim(),
        password,
      });
      const destination =
        fromPath || (signedInUser.role === "editor" ? "/admin" : "/");
      navigate(destination, { replace: true });
    } catch (err) {
      setFieldErrors(err.errors || {});
      setFormError(err.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setFieldErrors({});
    setFormError("");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-line bg-white/85 shadow-sm lg:grid-cols-12">
        {/* Editorial Left Panel */}
        <div className="flex flex-col justify-between bg-teal p-8 text-ivory sm:p-10 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ivory/75">
              KreolCulture Membership
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight">
              Welcome back to the magazine.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-ivory/85">
              Sign in to access your saved dispatches, resume long-form essays
              across devices, or open the Editor Desk.
            </p>
          </div>

          {/* Demo Accounts Helper */}
          <div className="mt-8 rounded-2xl border border-ivory/20 bg-ivory/10 p-4 text-xs">
            <p className="font-semibold uppercase tracking-wider text-ivory">
              Local Demo Accounts
            </p>
            <p className="mt-1 text-ivory/80">
              Quick-fill seeded local fixtures for testing:
            </p>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() =>
                  fillDemo("reader@kreolculture.demo", "KreolReader2026!")
                }
                className="flex w-full items-center justify-between rounded-xl border border-ivory/20 bg-ivory/10 px-3 py-2 text-left transition hover:bg-ivory/20"
              >
                <span>
                  <strong className="block">Reader Demo</strong>
                  <span className="text-[11px] text-ivory/80">
                    reader@kreolculture.demo
                  </span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider">
                  Fill
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  fillDemo("editor@kreolculture.demo", "KreolEditor2026!")
                }
                className="flex w-full items-center justify-between rounded-xl border border-ivory/20 bg-ivory/10 px-3 py-2 text-left transition hover:bg-ivory/20"
              >
                <span>
                  <strong className="block">Editor Demo</strong>
                  <span className="text-[11px] text-ivory/80">
                    editor@kreolculture.demo
                  </span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider">
                  Fill
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Form Right Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-ink">Sign In</h2>
          <p className="mt-1 text-sm text-muted">
            New to KreolCulture?{" "}
            <Link
              to="/register"
              state={{ from: fromLocation }}
              className="font-semibold text-terracotta hover:underline"
            >
              Create a reader account
            </Link>
          </p>

          {formError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-terracotta/35 bg-terracotta/10 px-4 py-3 text-sm text-terracotta"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="login-email"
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
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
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
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <KeyRound
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-widest text-ivory transition hover:bg-terracotta disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
