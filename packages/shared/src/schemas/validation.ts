import { z } from 'zod';

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().regex(/^\+?[0-9\s\-()]{7,20}$/, 'Invalid phone number').optional(),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password is required'),
});

export const ProfileUpdateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
  dob: z.string().datetime().optional(),
  nationality: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  currentLevel: z.enum(['10th', '12th', 'UG', 'PG', 'Working']).optional(),
  targetLevel: z.enum(['UG', 'PG', 'PhD']).optional(),
  targetYear: z.number().int().min(2024).max(2030).optional(),
  budgetMin: z.number().int().min(0).optional(),
  budgetMax: z.number().int().min(0).optional(),
  fieldInterests: z.array(z.string()).max(10).optional(),
});

export const StudentProfileSchema = z.object({
  normalisedGpa: z.number().min(0).max(4).optional(),
  englishScoreType: z.enum(['IELTS', 'TOEFL', 'PTE', 'Duolingo']).optional(),
  englishOverall: z.number().min(0).max(120).optional(),
  englishSpeaking: z.number().min(0).max(9).optional(),
  englishWriting: z.number().min(0).max(9).optional(),
  englishReading: z.number().min(0).max(9).optional(),
  englishListening: z.number().min(0).max(9).optional(),
  workExperienceMonths: z.number().int().min(0).max(600).optional(),
});

export const UploadRequestSchema = z.object({
  docType: z.enum(['10th', '12th', 'ug_year1', 'ug_year2', 'ug_year3', 'ug_consolidated', 'pg', 'english_test', 'work_exp']),
  fileName: z.string().min(1).max(255),
  contentType: z.enum(['application/pdf', 'image/jpeg', 'image/png', 'image/heic']),
  fileSizeBytes: z.number().int().min(1).max(10 * 1024 * 1024),
});

export const CourseFiltersSchema = z.object({
  field: z.string().optional(),
  subField: z.string().optional(),
  nfqLevel: z.number().int().min(6).max(10).optional(),
  intake: z.enum(['January', 'April', 'September']).optional(),
  feeMax: z.number().int().min(0).optional(),
  feeMin: z.number().int().min(0).optional(),
  city: z.string().optional(),
  scholarshipOnly: z.boolean().optional(),
  mode: z.enum(['full_time', 'part_time', 'online', 'blended']).optional(),
  universityId: z.string().uuid().optional(),
  search: z.string().max(100).optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(50).default(20),
});

export const ConsultationBookingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  type: z.enum(['video', 'phone', 'whatsapp']),
  notes: z.string().max(500).optional(),
});

export const ShortlistAddSchema = z.object({
  courseId: z.string().uuid(),
  notes: z.string().max(500).optional(),
});

export const ForumPostSchema = z.object({
  topic: z.string().min(1).max(50),
  question: z.string().min(10).max(1000),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;
export type StudentProfileInput = z.infer<typeof StudentProfileSchema>;
export type UploadRequestInput = z.infer<typeof UploadRequestSchema>;
export type CourseFiltersInput = z.infer<typeof CourseFiltersSchema>;
export type ConsultationBookingInput = z.infer<typeof ConsultationBookingSchema>;
export type ShortlistAddInput = z.infer<typeof ShortlistAddSchema>;
export type ForumPostInput = z.infer<typeof ForumPostSchema>;
