import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  BarChart3,
  Bell,
  FileCode2,
  Flame,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { logoutUser } from '../../store/slices/authSlice';
import { toggleColorScheme } from '../../store/slices/themeSlice';
import { userApi } from '../../api/userApi';
import QuickSearchModal from './QuickSearchModal';
import Logo from '../brand/Logo';

const PRIMARY_LINKS = [
  { to: '/problems', label: 'Problems' },
  { to: '/sprint', label: 'Sprint' },
  { to: '/contests', label: 'Contests' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

const iconButton =
  'flex h-9 w-9 items-center justify-center rounded-lg text-content-secondary transition-colors hover:bg-surface-elevated hover:text-content-primary';

const menuItem =
  'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-content-secondary hover:bg-surface-elevated hover:text-content-primary';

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

  // Cmd/Ctrl + K opens problem search from anywhere.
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
    `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-surface-elevated text-content-primary'
        : 'text-content-secondary hover:text-content-primary'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/85 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to={isAuthenticated ? '/problems' : '/'} aria-label="CodeForge home" className="inline-flex shrink-0 items-center">
              <Logo />
            </Link>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {PRIMARY_LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} className={navLinkClass}>
                  {l.label}
                </NavLink>
              ))}
              {canManageContests && user?.role !== 'admin' && (
                <NavLink to="/admin/contests/new" className={navLinkClass}>
                  New contest
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-9 items-center gap-3 rounded-lg border border-border-subtle px-3 text-sm text-content-muted transition-colors hover:border-border-strong hover:text-content-secondary lg:inline-flex"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search problems</span>
              <kbd>⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search problems"
              className={`${iconButton} lg:hidden`}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => dispatch(toggleColorScheme())}
              aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={resolved === 'dark' ? 'Light theme' : 'Dark theme'}
              className={iconButton}
            >
              {resolved === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {isAuthenticated && user ? (
              <>
                {(user.currentStreak ?? 0) > 0 && (
                  <Link
                    to="/dashboard"
                    title="Days in a row you solved something"
                    className="hidden h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-content-secondary hover:bg-surface-elevated xl:inline-flex"
                  >
                    <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
                    {user.currentStreak}
                  </Link>
                )}

                <div ref={notifRef} className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((o) => !o)}
                    aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                    aria-expanded={notifOpen}
                    className={`${iconButton} relative`}
                  >
                    <Bell className="h-4 w-4" aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-surface" />
                    )}
                  </button>
                  {notifOpen && (
                    <div className="cf-panel-pop absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-border-subtle bg-surface-secondary shadow-2xl shadow-black/30">
                      <div className="border-b border-border-subtle px-4 py-3 text-sm font-semibold">
                        Notifications
                      </div>
                      <div className="max-h-72 divide-y divide-border-subtle overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="p-5 text-center text-sm text-content-muted">
                            You&apos;re all caught up.
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n._id}
                              type="button"
                              onClick={() => !n.read && handleMarkRead(n._id)}
                              className={`block w-full px-4 py-3 text-left text-sm ${
                                n.read ? 'opacity-60' : 'bg-accent-muted'
                              }`}
                            >
                              <p className="font-medium text-content-primary">{n.title}</p>
                              <p className="mt-0.5 text-content-secondary">{n.message}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div ref={profileMenuRef} className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((o) => !o)}
                    aria-expanded={profileMenuOpen}
                    aria-label="Account menu"
                    className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90"
                  >
                    {user.username?.[0]?.toUpperCase() || 'U'}
                  </button>
                  {profileMenuOpen && (
                    <div className="cf-panel-pop absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-border-subtle bg-surface-secondary shadow-2xl shadow-black/30">
                      <div className="border-b border-border-subtle px-4 py-3">
                        <p className="truncate text-sm font-semibold">{user.username}</p>
                        <p className="text-xs text-content-muted">
                          {user.totalSolved ?? 0} solved · {user.totalPoints ?? 0} points
                        </p>
                      </div>
                      <div className="p-1.5">
                        <Link to={`/u/${user.username}`} onClick={() => setProfileMenuOpen(false)} className={menuItem}>
                          <UserIcon className="h-4 w-4" /> Profile
                        </Link>
                        <Link to="/dashboard" onClick={() => setProfileMenuOpen(false)} className={menuItem}>
                          <BarChart3 className="h-4 w-4" /> Progress
                        </Link>
                        <Link to="/submissions" onClick={() => setProfileMenuOpen(false)} className={menuItem}>
                          <FileCode2 className="h-4 w-4" /> Submissions
                        </Link>
                        {user.role === 'admin' && (
                          <Link to="/admin" onClick={() => setProfileMenuOpen(false)} className={menuItem}>
                            <ShieldCheck className="h-4 w-4" /> Admin
                          </Link>
                        )}
                        <div className="my-1.5 border-t border-border-subtle" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className={`${menuItem} w-full hover:text-red-500`}
                        >
                          <LogOut className="h-4 w-4" /> Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-content-secondary hover:text-content-primary"
                >
                  Sign in
                </Link>
                <Link to="/register" className="cf-btn-primary">
                  Get started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className={`${iconButton} md:hidden`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            className="border-t border-border-subtle bg-surface px-4 py-3 md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-0.5">
              {PRIMARY_LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className={menuItem}>
                  {l.label}
                </NavLink>
              ))}
              {isAuthenticated && user ? (
                <>
                  <div className="my-1.5 border-t border-border-subtle" />
                  <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={menuItem}>
                    Progress
                  </NavLink>
                  <NavLink to="/submissions" onClick={() => setMobileOpen(false)} className={menuItem}>
                    Submissions
                  </NavLink>
                  <NavLink to={`/u/${user.username}`} onClick={() => setMobileOpen(false)} className={menuItem}>
                    Profile
                  </NavLink>
                  {user.role === 'admin' && (
                    <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={menuItem}>
                      Admin
                    </NavLink>
                  )}
                  <button type="button" onClick={handleLogout} className={`${menuItem} text-left hover:text-red-500`}>
                    Sign out
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-3">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="cf-btn-secondary flex-1">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="cf-btn-primary flex-1">
                    Get started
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
