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
    `px-3 py-1.5 font-display text-sm font-bold transition ${
      isActive
        ? 'text-ink underline decoration-coral decoration-[3px] underline-offset-[6px] dark:text-paper'
        : 'text-ink/60 hover:text-ink dark:text-paper/60 dark:hover:text-paper'
    }`;

  const themeLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/90 backdrop-blur dark:border-paper/80 dark:bg-inkdeep/90 transition-colors duration-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-ink dark:text-paper"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-ink bg-coral shadow-popsm dark:border-paper">
            <Ticket className="h-5 w-5 text-ink" strokeWidth={2.5} />
          </span>
          <span>StagePass</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 border-ink bg-paperwarm text-ink shadow-popsm transition hover:-translate-y-0.5 dark:border-paper dark:bg-ink dark:text-sun"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-iris" />}
          </button>

          {isAuthenticated && user && (
            <>
              <div className="text-right">
                <p className="font-display text-sm font-bold leading-none text-ink dark:text-paper">
                  {user.name}
                </p>
                <p className="kicker mt-1 text-ink/50 dark:text-paper/50">{user.role}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border-2 border-ink bg-paperwarm px-3 py-1.5 font-display text-sm font-bold text-ink shadow-popsm transition hover:-translate-y-0.5 dark:border-paper dark:bg-ink dark:text-paper"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 border-ink bg-paperwarm text-ink dark:border-paper dark:bg-ink dark:text-sun"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4 text-iris" />}
          </button>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border-2 border-ink p-1.5 text-ink dark:border-paper dark:text-paper"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t-2 border-ink bg-paper dark:border-paper/80 dark:bg-inkdeep px-4 py-3 space-y-2">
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
              <div className="pt-2 border-t-2 border-dashed border-ink/25 dark:border-paper/25 flex items-center justify-between">
                <span className="kicker text-ink/50 dark:text-paper/50">
                  {user?.name} · {user?.role}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border-2 border-ink px-3 py-1 font-display text-xs font-bold text-ink dark:border-paper dark:text-paper"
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
