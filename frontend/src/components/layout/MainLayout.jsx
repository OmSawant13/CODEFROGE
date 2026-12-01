import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import SideRail from './SideRail';
import QuickSearchModal from './QuickSearchModal';

export default function MainLayout() {
  const { pathname } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const showSideRail = pathname !== '/';

  return (
    <div className="flex min-h-screen flex-col bg-surface text-content-primary">
      <Navbar />
      <div className="flex flex-1">
        {showSideRail && <SideRail onOpenSearch={() => setSearchOpen(true)} />}
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <footer className="border-t border-border-subtle bg-surface-secondary py-3.5 text-center text-xs text-content-muted">
        CodeForge — Competitive Programming &amp; Online Judge Arena
      </footer>
      <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
