import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Code2, LogOut, Menu, Moon, ShieldCheck, Sun, User as UserIcon, X } from 'lucide-react';
import { logoutUser } from '../../store/slices/authSlice';
import { toggleColorScheme } from '../../store/slices/themeSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { resolved } = useSelector((state) => state.theme);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'text-emerald-500' : 'text-content-secondary hover:text-content-primary'
    }`;

  const canManageContests =
    user?.role === 'admin' || (user?.role === 'contest_manager' && user?.contestManagerApproved);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-secondary/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="flex items-center gap-2 font-mono text-base font-bold tracking-tight text-content-primary"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>CodeForge</span>
          </Link>

          <nav className="hidden items-center gap-5 md:flex" aria-label="Main navigation">
            <NavLink to="/problems" className={navLinkClass}>
              Problems
            </NavLink>
            <NavLink to="/contests" className={navLinkClass}>
              Contests
            </NavLink>
            <NavLink to="/leaderboard" className={navLinkClass}>
              Leaderboard
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/submissions" className={navLinkClass}>
                  Submissions
                </NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
            {canManageContests && user?.role !== 'admin' && (
              <NavLink to="/admin/contests/new" className={navLinkClass}>
                Manage Contests
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => dispatch(toggleColorScheme())}
            aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface text-content-secondary hover:text-content-primary transition-colors"
          >
            {resolved === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {isAuthenticated && user ? (
            <div className="hidden items-center gap-2.5 sm:flex">
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-mono text-xs text-emerald-500"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin
                </Link>
              )}
              <Link
                to={`/u/${user.username}`}
                className="flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-content-primary hover:border-emerald-500/40 transition-colors"
              >
                <UserIcon className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                <span className="font-mono">{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-content-secondary hover:border-rose-500/40 hover:text-rose-400 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-content-secondary hover:text-content-primary transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 transition-colors"
              >
                Create Account
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface text-content-secondary md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="border-t border-border-subtle bg-surface-secondary px-4 py-3 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-2.5">
            <NavLink to="/problems" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Problems
            </NavLink>
            <NavLink to="/contests" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Contests
            </NavLink>
            <NavLink to="/leaderboard" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Leaderboard
            </NavLink>
            {isAuthenticated && user ? (
              <>
                <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink
                  to="/submissions"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Submissions
                </NavLink>
                <NavLink
                  to={`/u/${user.username}`}
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Profile ({user.username})
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                    Admin Panel
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 text-left text-sm font-medium text-rose-400"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium text-content-secondary"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium text-emerald-500"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
