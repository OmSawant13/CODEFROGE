import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-content-primary">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-border-subtle bg-surface-secondary py-4 text-center text-xs text-content-muted">
        CodeForge Online Coding Judge — Phase 1 Foundation
      </footer>
    </div>
  );
}
