import { create } from 'zustand';
import { supabase } from '../utils/supabase';
import { persist } from 'zustand/middleware';
import type { User, StudentProfile, AcademicDocument, CourseFilters } from '@destiny/shared';

const createGuestUser = (): User => {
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

// ─── Auth Store ────────────────────────────────────────────────────────────
interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  continueAsGuest: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      isGuest: false,
      setUser: (user) => set({ user, isAuthenticated: !!user, isGuest: false, isLoading: false }),
      setLoading: (isLoading) => set({ isLoading }),
      continueAsGuest: () => set({ user: createGuestUser(), isAuthenticated: true, isGuest: true, isLoading: false }),
      logout: () => { supabase.auth.signOut(); set({ user: null, isAuthenticated: false, isGuest: false }); },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated, isGuest: state.isGuest }),
    }
  )
);

// ─── Profile Store ─────────────────────────────────────────────────────────
interface ProfileStore {
  profile: StudentProfile | null;
  documents: AcademicDocument[];
  profileScore: number;
  setProfile: (profile: StudentProfile) => void;
  setDocuments: (docs: AcademicDocument[]) => void;
  addDocument: (doc: AcademicDocument) => void;
  updateDocument: (id: string, update: Partial<AcademicDocument>) => void;
  removeDocument: (id: string) => void;
}

export const useProfileStore = create<ProfileStore>()((set) => ({
  profile: null,
  documents: [],
  profileScore: 0,
  setProfile: (profile) => set({ profile, profileScore: profile.profileScore }),
  setDocuments: (documents) => set({ documents }),
  addDocument: (doc) => set((state) => ({ documents: [doc, ...state.documents] })),
  updateDocument: (id, update) => set((state) => ({
    documents: state.documents.map((d) => (d.id === id ? { ...d, ...update } : d)),
  })),
  removeDocument: (id) => set((state) => ({
    documents: state.documents.filter((d) => d.id !== id),
  })),
}));

// ─── Explore Store ─────────────────────────────────────────────────────────
interface ExploreStore {
  selectedDomain: string | null;
  selectedSubField: string | null;
  searchQuery: string;
  filters: CourseFilters;
  exploreTab: number;
  shortlist: string[];        // course IDs
  setDomain: (domain: string | null) => void;
  setSubField: (subField: string | null) => void;
  setSearchQuery: (q: string) => void;
  setFilters: (filters: Partial<CourseFilters>) => void;
  clearFilters: () => void;
  setExploreTab: (tab: number) => void;
  toggleShortlist: (courseId: string) => void;
  isShortlisted: (courseId: string) => boolean;
}

export const useExploreStore = create<ExploreStore>()(
  persist(
    (set, get) => ({
      selectedDomain: null,
      selectedSubField: null,
      searchQuery: '',
      filters: {},
      exploreTab: 0,
      shortlist: [],
      setDomain: (selectedDomain) => set({ selectedDomain }),
      setSubField: (selectedSubField) => set({ selectedSubField }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setFilters: (newFilters) => set((state) => ({ filters: { ...state.filters, ...newFilters } })),
      clearFilters: () => set({ filters: {} }),
      setExploreTab: (exploreTab) => set({ exploreTab }),
      toggleShortlist: (courseId) => set((state) => ({
        shortlist: state.shortlist.includes(courseId)
          ? state.shortlist.filter((id) => id !== courseId)
          : [...state.shortlist, courseId],
      })),
      isShortlisted: (courseId) => get().shortlist.includes(courseId),
    }),
    {
      name: 'explore-storage',
      partialize: (state) => ({ shortlist: state.shortlist }),
    }
  )
);

// ─── App Store ─────────────────────────────────────────────────────────────
interface AppStore {
  hasUnreadNotifications: boolean;
  onboardingComplete: boolean;
  setHasUnread: (val: boolean) => void;
  setOnboardingComplete: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      hasUnreadNotifications: false,
      onboardingComplete: false,
      setHasUnread: (hasUnreadNotifications) => set({ hasUnreadNotifications }),
      setOnboardingComplete: () => set({ onboardingComplete: true }),
    }),
    { name: 'app-storage' }
  )
);
