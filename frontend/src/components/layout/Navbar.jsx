import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Code2, LogOut, Moon, Sun, ShieldCheck, User as UserIcon } from 'lucide-react';
import { logoutUser } from '../../store/slices/authSlice';
import { toggleColorScheme } from '../../store/slices/themeSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { resolved } = useSelector((state) => state.theme);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-emerald-500' : 'text-content-secondary hover:text-content-primary'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-secondary/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="flex items-center gap-2 font-mono text-base font-bold tracking-tight text-content-primary"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>CodeForge</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                <span className="text-sm text-content-muted" title="Coming in Phase 2">
                  Problems
                </span>
                <span className="text-sm text-content-muted" title="Coming in Phase 6">
                  Contests
                </span>
                <span className="text-sm text-content-muted" title="Coming in Phase 6">
                  Leaderboard
                </span>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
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
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <span className="hidden items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-mono text-xs text-emerald-500 sm:inline-flex">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin
                </span>
              )}
              <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-content-primary">
                <UserIcon className="h-3.5 w-3.5 text-content-secondary" aria-hidden="true" />
                <span className="font-mono">{user.username}</span>
              </div>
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
            <div className="flex items-center gap-2">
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
        </div>
      </div>
    </header>
  );
}
