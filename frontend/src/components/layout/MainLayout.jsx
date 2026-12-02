import { Link, Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import { LogoMark } from '../brand/Logo';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-content-primary">
      <Navbar />
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-border-subtle">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-content-muted sm:px-6">
          <span className="flex items-center gap-2.5">
            <LogoMark className="h-5 w-5" />
            CodeForge · practice coding problems in a real sandbox
          </span>
          <nav className="flex gap-5" aria-label="Footer">
            <Link to="/problems" className="hover:text-content-primary">Problems</Link>
            <Link to="/contests" className="hover:text-content-primary">Contests</Link>
            <Link to="/leaderboard" className="hover:text-content-primary">Leaderboard</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
