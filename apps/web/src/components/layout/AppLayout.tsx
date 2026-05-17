import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Home, Search, Bookmark, Globe, Users } from 'lucide-react';
import { useAppStore } from '../../store';

const NAV_ITEMS = [
  { to: '/app/home',      label: 'Home',      Icon: Home },
  { to: '/app/explore',   label: 'Explore',   Icon: Search },
  { to: '/app/shortlist', label: 'Saved',     Icon: Bookmark },
  { to: '/app/ireland',   label: 'Ireland',   Icon: Globe },
  { to: '/app/community', label: 'Community', Icon: Users },
];

export function AppLayout() {
  const location = useLocation();
  const { hasUnreadNotifications } = useAppStore();

  return (
    <div className="flex flex-col h-screen bg-bg max-w-md mx-auto relative">
      {/* Screen content */}
      <main className="flex-1 overflow-y-auto pb-20 no-scrollbar">
        <Outlet />
      </main>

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
