import { describe, it, expect } from 'vitest';
import {
  RegisterSchema,
  LoginSchema,
  ProfileUpdateSchema,
  StudentProfileSchema,
  UploadRequestSchema,
  CourseFiltersSchema,
  ConsultationBookingSchema,
  ShortlistAddSchema,
  ForumPostSchema,
} from './validation';

describe('validation schemas', () => {
  describe('RegisterSchema', () => {
    it('accepts a valid registration payload', () => {
      const r = RegisterSchema.safeParse({
        email: 'student@example.com',
        password: 'Passw0rd!',
        name: 'Alice Kumar',
        phone: '+91 9876543210',
      });
      expect(r.success).toBe(true);
    });

    it('rejects invalid email and short password', () => {
      const r = RegisterSchema.safeParse({
        email: 'not-an-email',
        password: 'short',
        name: 'A',
      });
      expect(r.success).toBe(false);
    });
  });

  describe('LoginSchema', () => {
    it('requires non-empty password', () => {
      expect(LoginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false);
      expect(LoginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true);
    });
  });

  describe('ProfileUpdateSchema', () => {
    it('accepts partial updates', () => {
      const r = ProfileUpdateSchema.safeParse({ targetLevel: 'PG', budgetMax: 20000 });
      expect(r.success).toBe(true);
    });

    it('rejects out-of-range year and too many interests', () => {
      const r = ProfileUpdateSchema.safeParse({
        targetYear: 2035,
        fieldInterests: Array.from({ length: 11 }, (_, i) => `f${i}`),
      });
      expect(r.success).toBe(false);
    });
  });

  describe('StudentProfileSchema', () => {
    it('accepts realistic score values', () => {
      const r = StudentProfileSchema.safeParse({
        normalisedGpa: 3.6,
        englishScoreType: 'IELTS',
        englishOverall: 7,
        englishSpeaking: 6.5,
        englishWriting: 7,
        englishReading: 7.5,
        englishListening: 7,
        workExperienceMonths: 18,
      });
      expect(r.success).toBe(true);
    });

    it('rejects GPA > 4 and invalid score type', () => {
      const r = StudentProfileSchema.safeParse({
        normalisedGpa: 4.1,
        englishScoreType: 'GRE',
      });
      expect(r.success).toBe(false);
    });
  });

  describe('UploadRequestSchema', () => {
    it('accepts max-size boundary', () => {
      const r = UploadRequestSchema.safeParse({
        docType: 'ug_consolidated',
        fileName: 'transcript.pdf',
        contentType: 'application/pdf',
        fileSizeBytes: 10 * 1024 * 1024,
      });
      expect(r.success).toBe(true);
    });

    it('rejects oversized files', () => {
      const r = UploadRequestSchema.safeParse({
        docType: 'ug_consolidated',
        fileName: 'transcript.pdf',
        contentType: 'application/pdf',
        fileSizeBytes: 10 * 1024 * 1024 + 1,
      });
      expect(r.success).toBe(false);
    });
  });

  describe('CourseFiltersSchema', () => {
    it('applies defaults for page and limit', () => {
      const r = CourseFiltersSchema.parse({ field: 'Engineering' });
      expect(r.page).toBe(1);
      expect(r.limit).toBe(20);
    });

    it('rejects invalid intake and high limit', () => {
      const r = CourseFiltersSchema.safeParse({ intake: 'December', limit: 500 });
      expect(r.success).toBe(false);
    });
  });

  describe('ConsultationBookingSchema', () => {
    it('accepts valid date and time formats', () => {
      expect(ConsultationBookingSchema.safeParse({ date: '2026-10-20', time: '10:30', type: 'video' }).success).toBe(true);
    });

    it('rejects invalid date/time formats', () => {
      expect(ConsultationBookingSchema.safeParse({ date: '20-10-2026', time: '1030', type: 'video' }).success).toBe(false);
    });
  });

  describe('ShortlistAddSchema', () => {
    it('requires UUID courseId', () => {
      expect(ShortlistAddSchema.safeParse({ courseId: '123' }).success).toBe(false);
      expect(ShortlistAddSchema.safeParse({ courseId: '8f6d602f-15af-4d7c-a1db-60859fd5e2e1' }).success).toBe(true);
    });
  });

  describe('ForumPostSchema', () => {
    it('enforces topic/question bounds', () => {
      expect(ForumPostSchema.safeParse({ topic: 'Visa', question: 'How do I apply for an Irish student visa from India?' }).success).toBe(true);
      expect(ForumPostSchema.safeParse({ topic: '', question: 'short' }).success).toBe(false);
    });
  });
});
