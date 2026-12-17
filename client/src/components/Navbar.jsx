import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Bookmark,
  ChevronDown,
  LogOut,
  Menu,
  PenSquare,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Stories", to: "/stories" },
  { label: "Shop", to: "/shop" },
  { label: "Contact", to: "/contact" },
];

export const Navbar = () => {
  const { user, isAuthenticated, isEditor, savedStoryIds, logout } = useAuth();
  const { itemCount, openCart } = useCart();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium tracking-wide transition-colors ${
      isActive
        ? "text-terracotta"
        : "text-ink/80 hover:text-terracotta"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Masthead Wordmark */}
        <Link to="/" className="group flex min-w-0 flex-col leading-none">
          <span className="font-display text-xl font-bold tracking-tight text-ink transition-colors group-hover:text-terracotta sm:text-[1.75rem]">
            KreolCulture
          </span>
          <span className="mt-1 truncate text-[9px] font-semibold uppercase tracking-[0.18em] text-teal sm:text-[10px] sm:tracking-[0.26em]">
            International Kreol Magazine
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={navLinkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {isAuthenticated && (
            <Link
              to="/saved"
              aria-label="Saved Stories"
              className="relative inline-flex items-center gap-1.5 rounded-full border border-line bg-sand/70 px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-teal hover:text-teal"
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Saved</span>
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-teal px-1 text-[10px] font-semibold text-ivory">
                {savedStoryIds.length}
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shop cart"
            className="relative inline-flex items-center justify-center rounded-full border border-line bg-sand/70 p-2 text-ink transition hover:border-terracotta hover:text-terracotta"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-ivory">
                {itemCount}
              </span>
            )}
          </button>

          {/* Desktop Account Controls */}
          <div className="hidden md:block">
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40"
                >
                  <User className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                  <span className="max-w-28 truncate">{user?.name}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-line bg-ivory py-1.5 shadow-lg">
                    <div className="border-b border-line px-3.5 py-2">
                      <p className="truncate text-xs font-semibold text-ink">
                        {user?.name}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {user?.email}
                      </p>
                    </div>

                    <Link
                      to="/saved"
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-ink transition hover:bg-sand"
                    >
                      <Bookmark className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                      Saved Stories ({savedStoryIds.length})
                    </Link>

                    {isEditor && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-ink transition hover:bg-sand"
                      >
                        <PenSquare
                          className="h-3.5 w-3.5 text-terracotta"
                          aria-hidden="true"
                        />
                        Editor Desk
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 border-t border-line px-3.5 py-2 text-left text-xs font-medium text-terracotta transition hover:bg-sand"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center rounded-full bg-ink px-4 py-2 text-xs font-semibold tracking-wide text-ivory transition hover:bg-terracotta"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-line bg-sand/70 p-2 text-ink transition hover:border-ink/40 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Drawer */}
      {mobileOpen && (
        <div className="border-t border-line bg-ivory px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-sand text-terracotta"
                      : "text-ink hover:bg-sand/60"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 border-t border-line pt-3">
            {isAuthenticated ? (
              <div className="space-y-1">
                <div className="px-3 py-1">
                  <p className="text-xs font-semibold text-ink">{user?.name}</p>
                  <p className="text-[11px] text-muted">{user?.email}</p>
                </div>
                <Link
                  to="/saved"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-sand/60"
                >
                  <Bookmark className="h-4 w-4 text-teal" aria-hidden="true" />
                  Saved Stories ({savedStoryIds.length})
                </Link>
                {isEditor && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-sand/60"
                  >
                    <PenSquare
                      className="h-4 w-4 text-terracotta"
                      aria-hidden="true"
                    />
                    Editor Desk
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-terracotta hover:bg-sand/60"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex w-full items-center justify-center rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-ivory transition hover:bg-terracotta"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
