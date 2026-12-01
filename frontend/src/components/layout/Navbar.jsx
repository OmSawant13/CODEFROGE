import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Award,
  BarChart3,
  Bell,
  ChevronDown,
  Code2,
  FileCode2,
  Flame,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Trophy,
  User as UserIcon,
  X,
} from 'lucide-react';
import { logoutUser } from '../../store/slices/authSlice';
import { toggleColorScheme } from '../../store/slices/themeSlice';
import { userApi } from '../../api/userApi';
import QuickSearchModal from './QuickSearchModal';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { resolved } = useSelector((state) => state.theme);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const profileMenuRef = useRef(null);
  const notifRef = useRef(null);

  // Global Cmd/Ctrl + K shortcut for Quick Problem Search
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const onClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    userApi
      .getNotifications()
      .then((res) => {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    await dispatch(logoutUser());
    navigate('/login');
  };

  const handleMarkRead = async (id) => {
    try {
      await userApi.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // Ignore
    }
  };

  const canManageContests =
    user?.role === 'admin' || (user?.role === 'contest_manager' && user?.contestManagerApproved);

  const navLinkClass = ({ isActive }) =>
    `group relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-surface-elevated text-content-primary after:absolute after:inset-x-2.5 after:-bottom-[11px] after:h-[2px] after:bg-accent'
        : 'text-content-secondary hover:bg-surface-elevated/60 hover:text-content-primary'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-secondary/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Left: Brand + Primary Navigation */}
          <div className="flex items-center gap-5">
            <Link
              to={isAuthenticated ? '/dashboard' : '/'}
              className="flex shrink-0 items-center gap-2.5 group"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-neutral-950 shadow-sm transition-transform group-hover:scale-105">
                <Code2 className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-[15px] font-bold tracking-tight text-content-primary">
                  CodeForge
                </span>
                <span className="hidden rounded border border-border-subtle bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent xl:inline-block">
                  Judge
                </span>
              </div>
            </Link>

            <span className="hidden h-5 w-px bg-border-subtle md:block" aria-hidden="true" />

            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              <NavLink to="/problems" className={navLinkClass}>
                <ListChecks className="h-3.5 w-3.5 text-content-muted group-hover:text-accent" aria-hidden="true" />
                <span>Problems</span>
              </NavLink>
              <NavLink to="/contests" className={navLinkClass}>
                <Trophy className="h-3.5 w-3.5 text-content-muted group-hover:text-accent" aria-hidden="true" />
                <span>Contests</span>
              </NavLink>
              <NavLink to="/leaderboard" className={navLinkClass}>
                <Award className="h-3.5 w-3.5 text-content-muted group-hover:text-accent" aria-hidden="true" />
                <span>Leaderboard</span>
              </NavLink>
              {isAuthenticated && (
                <>
                  <NavLink to="/dashboard" className={navLinkClass}>
                    <BarChart3 className="h-3.5 w-3.5 text-content-muted group-hover:text-accent" aria-hidden="true" />
                    <span>Dashboard</span>
                  </NavLink>
                  <NavLink to="/submissions" className={navLinkClass}>
                    <FileCode2 className="h-3.5 w-3.5 text-content-muted group-hover:text-accent" aria-hidden="true" />
                    <span>Submissions</span>
                  </NavLink>
                </>
              )}
              {user?.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Admin</span>
                </NavLink>
              )}
              {canManageContests && user?.role !== 'admin' && (
                <NavLink to="/admin/contests/new" className={navLinkClass}>
                  <span>Manage Contests</span>
                </NavLink>
              )}
            </nav>
          </div>

          {/* Right: Command Search, Stats Pill, Notifications, Theme & Account Menu */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Quick Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search problems"
              className="hidden items-center gap-2.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-content-muted hover:border-neutral-500/60 hover:text-content-primary sm:inline-flex transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-content-muted" aria-hidden="true" />
              <span className="hidden lg:inline">Search problems...</span>
              <kbd className="rounded border border-border-subtle bg-surface-secondary px-1.5 py-0.5 font-mono text-[10px] text-content-muted">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search problems"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface text-content-secondary hover:text-content-primary sm:hidden"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => dispatch(toggleColorScheme())}
              aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface text-content-secondary hover:border-neutral-500/60 hover:text-content-primary transition-colors"
            >
              {resolved === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {isAuthenticated && user ? (
              <>
                {/* Streak & Points Pill */}
                <Link
                  to="/dashboard"
                  title="Streak & Total Points"
                  className="hidden items-center gap-2 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs xl:inline-flex hover:border-accent/50 transition-colors"
                >
                  <span className="inline-flex items-center gap-1 text-accent">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    {user.currentStreak ?? 0}d
                  </span>
                  <span className="h-3 w-px bg-border-subtle" aria-hidden="true" />
                  <span className="text-content-primary">{user.totalPoints ?? 0} pts</span>
                </Link>

                {/* Notifications Popover */}
                <div ref={notifRef} className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((o) => !o)}
                    aria-label="Notifications"
                    aria-expanded={notifOpen}
                    className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface text-content-secondary hover:border-neutral-500/60 hover:text-content-primary transition-colors"
                  >
                    <Bell className="h-4 w-4" aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />
                    )}
                  </button>

                  {notifOpen && (
                    <div className="cf-panel-pop absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-border-subtle bg-surface-secondary shadow-2xl">
                      <div className="border-b border-border-subtle bg-surface-elevated px-3.5 py-2.5 text-xs font-semibold text-content-primary">
                        Notifications
                      </div>
                      <div className="max-h-64 overflow-y-auto divide-y divide-border-subtle">
                        {notifications.length === 0 ? (
                          <p className="p-4 text-center text-xs text-content-muted">
                            You&apos;re all caught up.
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n._id}
                              type="button"
                              onClick={() => !n.read && handleMarkRead(n._id)}
                              className={`block w-full px-3.5 py-2.5 text-left text-xs ${
                                n.read ? 'opacity-60' : 'bg-accent-muted/40'
                              }`}
                            >
                              <p className="font-semibold text-content-primary">{n.title}</p>
                              <p className="mt-0.5 text-content-secondary">{n.message}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Account Dropdown */}
                <div ref={profileMenuRef} className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((o) => !o)}
                    aria-expanded={profileMenuOpen}
                    className="flex items-center gap-2 rounded-lg border border-border-subtle bg-surface py-1 pl-1.5 pr-2.5 text-xs font-medium text-content-primary hover:border-accent/50 transition-colors"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent font-mono text-xs font-bold text-neutral-950">
                      {user.username?.[0]?.toUpperCase() || 'U'}
                    </span>
                    <span className="font-mono max-w-[96px] truncate">{user.username}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-content-muted" aria-hidden="true" />
                  </button>

                  {profileMenuOpen && (
                    <div className="cf-panel-pop absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-border-subtle bg-surface-secondary shadow-2xl">
                      <div className="border-b border-border-subtle bg-surface-elevated px-3.5 py-2.5">
                        <p className="font-mono text-xs font-semibold text-content-primary truncate">
                          {user.username}
                        </p>
                        <p className="text-[11px] text-content-muted capitalize">{user.role}</p>
                      </div>
                      <div className="p-1.5 text-xs">
                        <Link
                          to={`/u/${user.username}`}
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
                        >
                          <UserIcon className="h-3.5 w-3.5 text-accent" />
                          <span>Profile & Heatmap</span>
                        </Link>
                        <Link
                          to="/dashboard"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
                        >
                          <BarChart3 className="h-3.5 w-3.5 text-accent" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/submissions"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
                        >
                          <FileCode2 className="h-3.5 w-3.5 text-accent" />
                          <span>Submissions</span>
                        </Link>
                        {user.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-accent hover:bg-surface-elevated"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>Admin Console</span>
                          </Link>
                        )}
                        <div className="my-1 border-t border-border-subtle" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-red-400 hover:bg-red-500/10"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-content-secondary hover:bg-surface-elevated hover:text-content-primary transition-colors"
                >
                  Sign in
                </Link>
                <Link to="/register" className="cf-btn-primary px-3.5 py-1.5 text-xs">
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Nav Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface text-content-secondary md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            className="border-t border-border-subtle bg-surface-secondary px-4 py-3 md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-1.5 text-sm">
              <NavLink
                to="/problems"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
              >
                Problems
              </NavLink>
              <NavLink
                to="/contests"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
              >
                Contests
              </NavLink>
              <NavLink
                to="/leaderboard"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
              >
                Leaderboard
              </NavLink>
              {isAuthenticated && user ? (
                <>
                  <NavLink
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
                  >
                    Dashboard
                  </NavLink>
                  <NavLink
                    to="/submissions"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
                  >
                    Submissions
                  </NavLink>
                  <NavLink
                    to={`/u/${user.username}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
                  >
                    Profile ({user.username})
                  </NavLink>
                  {user.role === 'admin' && (
                    <NavLink
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-accent hover:bg-surface-elevated"
                    >
                      Admin Console
                    </NavLink>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 rounded-lg px-3 py-2 text-left font-medium text-red-400 hover:bg-red-500/10"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="cf-btn-secondary flex-1 py-2 text-xs"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="cf-btn-primary flex-1 py-2 text-xs"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>
        )}
      </header>

      <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
