import { createClient } from '@supabase/supabase-js';
import type { User as AppUser } from '@destiny/shared';
import type { User as SupabaseUser } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://example.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'public-anon-key';

export const isSupabaseConfigured =
  !!import.meta.env.VITE_SUPABASE_URL
  && !!import.meta.env.VITE_SUPABASE_ANON_KEY
  && supabaseUrl !== 'https://example.supabase.co'
  && supabaseAnonKey !== 'public-anon-key';

if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  console.warn('Supabase env vars are missing. Auth will not work until VITE_SUPABASE_* are configured.');
}

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

// Helper: sign in with Google OAuth
export const signInWithGoogle = () =>
  supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });

// Helper: sign out
export const signOut = () => supabase.auth.signOut();

export const toAppUser = (authUser: SupabaseUser): AppUser => {
  const fullName = (authUser.user_metadata?.full_name as string | undefined)
    ?? (authUser.user_metadata?.name as string | undefined)
    ?? authUser.email?.split('@')[0]
    ?? 'Student';

  const now = new Date().toISOString();

  return {
    id: authUser.id,
    email: authUser.email ?? 'unknown@example.com',
    name: fullName,
    nationality: 'Indian',
    currentLevel: 'UG',
    targetLevel: 'PG',
    fieldInterests: [],
    createdAt: now,
    updatedAt: now,
  };
};

export const createGuestUser = (): AppUser => {
  const now = new Date().toISOString();

  return {
    id: 'guest-user',
    email: 'guest@destinyireland.local',
    name: 'Guest Student',
    nationality: 'Indian',
    currentLevel: 'UG',
    targetLevel: 'PG',
    fieldInterests: [],
    createdAt: now,
    updatedAt: now,
  };
};
