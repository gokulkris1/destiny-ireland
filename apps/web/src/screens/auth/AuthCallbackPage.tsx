import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../utils/supabase';
import { useAuthStore } from '../../store';
import { LoadingSpinner } from '../../components/ui/EmptyState';

export default function AuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        useAuthStore.getState().setUser({
          id: session.user.id,
          email: session.user.email ?? '',
          name: session.user.user_metadata?.full_name ?? session.user.email ?? '',
          nationality: session.user.user_metadata?.nationality ?? 'India',
          currentLevel: session.user.user_metadata?.currentLevel ?? 'UG',
          targetLevel: session.user.user_metadata?.targetLevel ?? 'PG',
          fieldInterests: [],
          createdAt: session.user.created_at ?? new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
      navigate(session ? '/app/home' : '/auth/login', { replace: true });
    });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <LoadingSpinner size={32} />
    </div>
  );
}
