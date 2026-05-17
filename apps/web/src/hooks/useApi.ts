/**
 * React Query hooks for all API calls.
 * Never use useEffect + fetch directly — always use these hooks.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../utils/api';
import type {
  University, Course, EligibilityResult, ShortlistItem,
  CourseFilters, ConsultationBookingInput, StudentProfile,
  AcademicDocument, PaginatedResponse, Consultation, TimeSlot,
  AlumniProfile, ForumPost, CommunityGroup, CityGuide
} from '@destiny/shared';

// ─── Query Keys ─────────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  profile: ['profile'] as const,
  documents: ['documents'] as const,
  universities: (filters?: object) => ['universities', filters] as const,
  university: (id: string) => ['university', id] as const,
  courses: (filters?: CourseFilters) => ['courses', filters] as const,
  course: (id: string) => ['course', id] as const,
  matched: ['courses', 'matched'] as const,
  eligibility: ['eligibility'] as const,
  shortlist: ['shortlist'] as const,
  consultations: ['consultations'] as const,
  consultSlots: (date: string) => ['consult-slots', date] as const,
  content: (key: string) => ['content', key] as const,
  alumni: (filters?: object) => ['alumni', filters] as const,
  forum: (topic?: string) => ['forum', topic] as const,
  community: ['community'] as const,
  cities: ['cities'] as const,
  city: (slug: string) => ['city', slug] as const,
};

// ─── Profile ─────────────────────────────────────────────────────────────
export function useProfile() {
  return useQuery({
    queryKey: QUERY_KEYS.profile,
    queryFn: () => api.get<StudentProfile>('/profile'),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<StudentProfile>) => api.put('/profile', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.profile });
      toast.success('Profile updated!');
    },
    onError: () => toast.error('Failed to update profile'),
  });
}

export function useDocuments() {
  return useQuery({
    queryKey: QUERY_KEYS.documents,
    queryFn: () => api.get<AcademicDocument[]>('/profile/documents'),
  });
}

export function useUploadDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ file, docType }: { file: File; docType: string }) => {
      // 1. Get signed URL
      const { uploadUrl, documentId } = await api.post<{ uploadUrl: string; documentId: string }>('/profile/documents', {
        docType,
        fileName: file.name,
        contentType: file.type,
        fileSizeBytes: file.size,
      });

      // 2. Upload directly to GCS
      await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      // 3. Mark as uploaded
      await api.put(`/profile/documents/${documentId}`, { status: 'uploaded' });
      return documentId;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.documents });
      toast.success('Document uploaded! Processing...');
    },
    onError: () => toast.error('Upload failed. Please try again.'),
  });
}

export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/profile/documents/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.documents });
      toast.success('Document removed');
    },
  });
}

// ─── Universities ─────────────────────────────────────────────────────────
export function useUniversities(filters?: { city?: string; search?: string }) {
  return useQuery({
    queryKey: QUERY_KEYS.universities(filters),
    queryFn: () => api.get<PaginatedResponse<University>>('/universities', { params: filters }),
  });
}

export function useUniversity(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.university(id),
    queryFn: () => api.get<University>(`/universities/${id}`),
    enabled: !!id,
  });
}

// ─── Courses ─────────────────────────────────────────────────────────────
export function useCourses(filters?: CourseFilters) {
  return useQuery({
    queryKey: QUERY_KEYS.courses(filters),
    queryFn: () => api.get<PaginatedResponse<Course>>('/courses', { params: filters }),
  });
}

export function useCourse(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.course(id),
    queryFn: () => api.get<Course>(`/courses/${id}`),
    enabled: !!id,
  });
}

export function useMatchedCourses() {
  return useQuery({
    queryKey: QUERY_KEYS.matched,
    queryFn: () => api.get<EligibilityResult[]>('/courses/matched'),
    retry: false,
  });
}

// ─── Eligibility ─────────────────────────────────────────────────────────
export function useEligibilityResults(filters?: { status?: string; field?: string }) {
  return useQuery({
    queryKey: QUERY_KEYS.eligibility,
    queryFn: () => api.get<EligibilityResult[]>('/eligibility/results', { params: filters }),
  });
}

export function useRecomputeEligibility() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post('/profile/recompute'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.eligibility });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.matched });
      toast.success('Eligibility updated!');
    },
  });
}

// ─── Shortlist ─────────────────────────────────────────────────────────────
export function useShortlist() {
  return useQuery({
    queryKey: QUERY_KEYS.shortlist,
    queryFn: () => api.get<ShortlistItem[]>('/shortlist'),
  });
}

export function useAddToShortlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ courseId, notes }: { courseId: string; notes?: string }) =>
      api.post('/shortlist', { courseId, notes }),
    onMutate: async () => {
      // Optimistic update handled via zustand store
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.shortlist });
    },
    onError: () => toast.error('Could not save course'),
  });
}

export function useRemoveFromShortlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (courseId: string) => api.delete(`/shortlist/${courseId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.shortlist });
    },
  });
}

// ─── Consultations ────────────────────────────────────────────────────────
export function useConsultationSlots(date: string) {
  return useQuery({
    queryKey: QUERY_KEYS.consultSlots(date),
    queryFn: () => api.get<TimeSlot[]>('/consultations/slots', { params: { date } }),
    enabled: !!date,
  });
}

export function useBookConsultation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ConsultationBookingInput) => api.post<Consultation>('/consultations/book', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.consultations });
      toast.success('Consultation booked! Check your email for the meeting link.');
    },
    onError: () => toast.error('Booking failed. Please try again or WhatsApp us directly.'),
  });
}

// ─── Content ─────────────────────────────────────────────────────────────
export function useCities() {
  return useQuery({
    queryKey: QUERY_KEYS.cities,
    queryFn: () => api.get<CityGuide[]>('/content/cities'),
  });
}

export function useCommunityGroups() {
  return useQuery({
    queryKey: QUERY_KEYS.community,
    queryFn: () => api.get<CommunityGroup[]>('/content/community'),
  });
}

export function useAlumni(filters?: { university?: string; year?: number }) {
  return useQuery({
    queryKey: QUERY_KEYS.alumni(filters),
    queryFn: () => api.get<AlumniProfile[]>('/content/alumni', { params: filters }),
  });
}

export function useForum(topic?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.forum(topic),
    queryFn: () => api.get<ForumPost[]>('/content/forum', { params: { topic } }),
  });
}
