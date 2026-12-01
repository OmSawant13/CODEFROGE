import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Award,
  BarChart3,
  Code2,
  FileCode2,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { toggleColorScheme } from '../../store/slices/themeSlice';

export default function SideRail({ onOpenSearch }) {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { resolved } = useSelector((state) => state.theme);

  const railItemClass = ({ isActive }) =>
    `relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
      isActive
        ? 'bg-surface-elevated text-accent before:absolute before:-left-1.5 before:h-5 before:w-0.5 before:rounded-r before:bg-accent'
        : 'text-content-muted hover:bg-surface-elevated/70 hover:text-content-primary'
    }`;

  return (
    <aside
      aria-label="Workspace quick rail"
      className="hidden w-12 shrink-0 flex-col items-center justify-between border-r border-border-subtle bg-surface-secondary py-3 md:flex"
    >
      <div className="flex flex-col items-center gap-2">
        <NavLink to="/problems" title="Problems" aria-label="Problems" className={railItemClass}>
          <Code2 className="h-4 w-4" />
        </NavLink>
        <NavLink to="/contests" title="Contests" aria-label="Contests" className={railItemClass}>
          <Trophy className="h-4 w-4" />
        </NavLink>
        <NavLink
          to="/leaderboard"
          title="Leaderboard"
          aria-label="Leaderboard"
          className={railItemClass}
        >
          <Award className="h-4 w-4" />
        </NavLink>
        {isAuthenticated && (
          <>
            <NavLink
              to="/dashboard"
              title="Dashboard"
              aria-label="Dashboard"
              className={railItemClass}
            >
              <BarChart3 className="h-4 w-4" />
            </NavLink>
            <NavLink
              to="/submissions"
              title="Submissions"
              aria-label="Submissions"
              className={railItemClass}
            >
              <FileCode2 className="h-4 w-4" />
            </NavLink>
          </>
        )}
        {user?.role === 'admin' && (
          <NavLink to="/admin" title="Admin Console" aria-label="Admin Console" className={railItemClass}>
            <ShieldCheck className="h-4 w-4" />
          </NavLink>
        )}
      </div>

      <div className="flex flex-col items-center gap-2">
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            title="Quick Search (⌘K)"
            aria-label="Quick Search"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-content-muted hover:bg-surface-elevated hover:text-content-primary transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => dispatch(toggleColorScheme())}
          title={resolved === 'dark' ? 'Switch to cream light mode' : 'Switch to dark mode'}
          aria-label="Toggle color theme"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-content-muted hover:bg-surface-elevated hover:text-content-primary transition-colors"
        >
          {resolved === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <NavLink
          to={isAuthenticated && user ? `/u/${user.username}` : '/login'}
          title={isAuthenticated && user ? `Profile (${user.username})` : 'Sign in'}
          aria-label="Account"
          className={railItemClass}
        >
          <UserIcon className="h-4 w-4" />
        </NavLink>
      </div>
    </aside>
  );
}
