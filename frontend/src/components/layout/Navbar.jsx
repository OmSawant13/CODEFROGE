import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Code2, Flame, LogOut, Menu, Moon, ShieldCheck, Sun, User as UserIcon, X } from 'lucide-react';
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
    `relative py-4 text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'text-content-primary after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent'
        : 'text-content-secondary hover:text-content-primary'
    }`;

  const canManageContests =
    user?.role === 'admin' || (user?.role === 'contest_manager' && user?.contestManagerApproved);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-secondary/95 backdrop-blur">
      <div className="mx-auto flex h-13 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="flex items-center gap-2.5 font-mono text-base font-bold tracking-tight text-content-primary"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-neutral-950">
              <Code2 className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </span>
            <span>CodeForge</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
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
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle bg-surface text-content-secondary hover:text-content-primary transition-colors"
          >
            {resolved === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {isAuthenticated && user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span
                title="Current coding streak"
                className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2 py-1 font-mono text-xs text-accent"
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {user.currentStreak ?? 0}
              </span>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 rounded-md border border-accent/30 bg-accent-muted px-2 py-1 font-mono text-xs font-medium text-accent"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin
                </Link>
              )}
              <Link
                to={`/u/${user.username}`}
                className="flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-content-primary hover:border-accent/50 transition-colors"
              >
                <UserIcon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span className="font-mono">{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-content-secondary hover:border-red-500/40 hover:text-red-400 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="rounded-md px-3 py-1.5 text-xs font-medium text-content-secondary hover:text-content-primary transition-colors"
              >
                Sign In
              </Link>
              <Link to="/register" className="cf-btn-primary px-3.5 py-1.5 text-xs">
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle bg-surface text-content-secondary md:hidden"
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
            <NavLink to="/problems" onClick={() => setMobileOpen(false)} className="text-sm text-content-secondary">
              Problems
            </NavLink>
            <NavLink to="/contests" onClick={() => setMobileOpen(false)} className="text-sm text-content-secondary">
              Contests
            </NavLink>
            <NavLink to="/leaderboard" onClick={() => setMobileOpen(false)} className="text-sm text-content-secondary">
              Leaderboard
            </NavLink>
            {isAuthenticated && user ? (
              <>
                <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className="text-sm text-content-secondary">
                  Dashboard
                </NavLink>
                <NavLink to="/submissions" onClick={() => setMobileOpen(false)} className="text-sm text-content-secondary">
                  Submissions
                </NavLink>
                <NavLink to={`/u/${user.username}`} onClick={() => setMobileOpen(false)} className="text-sm text-content-secondary">
                  Profile ({user.username})
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink to="/admin" onClick={() => setMobileOpen(false)} className="text-sm text-accent">
                    Admin Panel
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 text-left text-sm font-medium text-red-400"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-1">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-content-secondary">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-accent">
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
