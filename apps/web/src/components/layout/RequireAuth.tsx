// RequireAuth.tsx
import { type ReactNode, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store';
import { supabase, toAppUser } from '../../utils/supabase';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading, isGuest, setUser, setLoading } = useAuthStore();

  useEffect(() => {
    if (isGuest && isAuthenticated) {
      setLoading(false);
      return;
    }

    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(toAppUser(session.user));
      } else {
        setUser(null);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(toAppUser(session.user));
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [isGuest, isAuthenticated, setLoading, setUser]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-bg">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/auth/login" replace />;
  return <>{children}</>;
}
