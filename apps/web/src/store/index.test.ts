import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore, useProfileStore, useExploreStore, useAppStore } from './index';
import type { User, AcademicDocument } from '@destiny/shared';

const user: User = {
  id: 'u1',
  email: 'student@example.com',
  name: 'Test Student',
  nationality: 'Indian',
  currentLevel: 'UG',
  targetLevel: 'PG',
  fieldInterests: ['Data Science'],
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

const doc: AcademicDocument = {
  id: 'd1',
  userId: 'u1',
  docType: 'ug_consolidated',
  fileUrl: 'https://example.com/file.pdf',
  fileName: 'file.pdf',
  uploadStatus: 'pending',
  createdAt: '2026-01-01',
};

describe('zustand stores', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: true, isGuest: false });
    useProfileStore.setState({ profile: null, documents: [], profileScore: 0 });
    useExploreStore.setState({
      selectedDomain: null,
      selectedSubField: null,
      searchQuery: '',
      filters: {},
      exploreTab: 0,
      shortlist: [],
    });
    useAppStore.setState({ hasUnreadNotifications: false, onboardingComplete: false });
  });

  it('auth store sets user and handles logout', () => {
    useAuthStore.getState().setUser(user);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user?.id).toBe('u1');

    useAuthStore.getState().logout();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().isGuest).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('auth store supports continue as guest', () => {
    useAuthStore.getState().continueAsGuest();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().isGuest).toBe(true);
    expect(useAuthStore.getState().user?.id).toBe('guest-user');
  });

  it('auth store toggles loading state', () => {
    useAuthStore.getState().setLoading(false);
    expect(useAuthStore.getState().isLoading).toBe(false);
  });

  it('profile store sets profile and profileScore', () => {
    useProfileStore.getState().setProfile({
      id: 'p1',
      userId: 'u1',
      workExperienceMonths: 10,
      fieldInterests: ['Data Science'],
      profileScore: 72,
    });
    expect(useProfileStore.getState().profileScore).toBe(72);
    expect(useProfileStore.getState().profile?.id).toBe('p1');
  });

  it('profile store adds, updates, and removes documents', () => {
    useProfileStore.getState().addDocument(doc);
    expect(useProfileStore.getState().documents.length).toBe(1);

    useProfileStore.getState().updateDocument('d1', { uploadStatus: 'processing' });
    expect(useProfileStore.getState().documents[0].uploadStatus).toBe('processing');

    useProfileStore.getState().removeDocument('d1');
    expect(useProfileStore.getState().documents.length).toBe(0);
  });

  it('explore store updates query, filters and tabs', () => {
    useExploreStore.getState().setSearchQuery('computer science');
    useExploreStore.getState().setDomain('sci-tech');
    useExploreStore.getState().setSubField('ai-ml');
    useExploreStore.getState().setExploreTab(2);
    useExploreStore.getState().setFilters({ city: 'Dublin', feeMax: 18000 });

    const s = useExploreStore.getState();
    expect(s.searchQuery).toBe('computer science');
    expect(s.selectedDomain).toBe('sci-tech');
    expect(s.selectedSubField).toBe('ai-ml');
    expect(s.exploreTab).toBe(2);
    expect(s.filters.city).toBe('Dublin');
    expect(s.filters.feeMax).toBe(18000);
  });

  it('explore shortlist toggle and query helpers work', () => {
    const s = useExploreStore.getState();
    expect(s.isShortlisted('c1')).toBe(false);

    s.toggleShortlist('c1');
    expect(useExploreStore.getState().isShortlisted('c1')).toBe(true);

    s.toggleShortlist('c1');
    expect(useExploreStore.getState().isShortlisted('c1')).toBe(false);
  });

  it('explore clearFilters resets all filters', () => {
    useExploreStore.getState().setFilters({ feeMin: 5000, mode: 'full_time' });
    useExploreStore.getState().clearFilters();
    expect(useExploreStore.getState().filters).toEqual({});
  });

  it('app store updates unread flag and onboarding state', () => {
    useAppStore.getState().setHasUnread(true);
    expect(useAppStore.getState().hasUnreadNotifications).toBe(true);

    useAppStore.getState().setOnboardingComplete();
    expect(useAppStore.getState().onboardingComplete).toBe(true);
  });
});
