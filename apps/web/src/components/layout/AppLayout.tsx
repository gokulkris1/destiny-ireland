import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, Search, Bookmark, Map, Users, Phone } from 'lucide-react';
import { useAppStore } from '../../store';
import { Logo } from '../ui/Logo';
import { AiChat } from '../ai/AiChat';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const NAV_ITEMS = [
  { to: '/app/home',      label: 'Home',      Icon: Home },
  { to: '/app/explore',   label: 'Explore',   Icon: Search },
  { to: '/app/journey',   label: 'Journey',   Icon: Map },
  { to: '/app/shortlist', label: 'Saved',     Icon: Bookmark },
  { to: '/app/community', label: 'Community', Icon: Users },
];

export function AppLayout() {
  const location = useLocation();
  const { hasUnreadNotifications } = useAppStore();

  return (
    <div className="flex flex-col h-screen bg-bg max-w-md mx-auto relative">
      <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-border px-4 py-2.5">
        {/* Irish tricolor accent */}
        <div className="absolute top-0 left-0 right-0 h-0.5 flex" aria-hidden>
          <div className="flex-1 bg-[#169b62]" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-[#ff883e]" />
        </div>
        <div className="flex items-center justify-between">
          <Logo size="sm" />
          <span className="text-xs text-text-secondary select-none" aria-hidden>☘️ Fáilte</span>
        </div>
      </header>

      {/* Screen content */}
      <main className="flex-1 overflow-y-auto pb-28 no-scrollbar">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>

      <a
        href="https://wa.me/353874062694"
        target="_blank"
        rel="noreferrer"
        className="fixed right-4 bottom-40 z-[60] rounded-full bg-primary text-white p-3 shadow-lg"
        aria-label="Open WhatsApp support"
      >
        <Phone size={20} />
      </a>

      <AiChat />

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-surface border-t border-border z-50 bottom-nav-safe">
        <div className="flex">
          {NAV_ITEMS.map(({ to, label, Icon }) => {
            const isActive = location.pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 relative"
              >
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className={isActive ? 'text-primary' : 'text-text-light'}
                />
                <span
                  className={`text-[10px] font-semibold ${isActive ? 'text-primary' : 'text-text-light'}`}
                >
                  {label}
                </span>
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full" />
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
