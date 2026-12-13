import { Menu, Moon, ShieldCheck, Sun, Ticket, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-600/10 text-indigo-700 border border-indigo-500/30 dark:bg-indigo-500/20 dark:text-indigo-300'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/70'
    }`;

  const themeLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 dark:border-slate-800/80 dark:bg-slate-950/90 backdrop-blur transition-colors duration-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 dark:text-white font-bold text-lg tracking-tight"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
            <Ticket className="h-5 w-5 text-white" />
          </span>
          <span>StagePass</span>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <NavLink to="/" end className={navLinkClass}>
                Events
              </NavLink>
              <NavLink to="/my-bookings" className={navLinkClass}>
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin/events" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    Manage Events
                  </span>
                </NavLink>
              )}
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Sign In
              </NavLink>
              <NavLink to="/register" className={navLinkClass}>
                Register
              </NavLink>
            </>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            aria-label={themeLabel}
            title={themeLabel}
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800 transition"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-indigo-600" />}
          </button>

          {isAuthenticated && user && (
            <>
              <div className="text-right">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-none">
                  {user.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 capitalize">
                  {user.role}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition"
              >
                Logout
              </button>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            aria-label={`${themeLabel} mobile`}
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-indigo-600" />}
          </button>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 px-4 py-3 space-y-2">
          {isAuthenticated ? (
            <>
              <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Events
              </NavLink>
              <NavLink to="/my-bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin/events" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Manage Events
                </NavLink>
              )}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Signed in as{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{user?.name}</strong> (
                  {user?.role})
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-1">
              <NavLink to="/login" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Sign In
              </NavLink>
              <NavLink to="/register" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Register
              </NavLink>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
