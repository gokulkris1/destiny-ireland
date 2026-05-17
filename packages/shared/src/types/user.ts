export type EducationLevel = '10th' | '12th' | 'UG' | 'PG' | 'Working';
export type TargetLevel = 'UG' | 'PG' | 'PhD';
export type EnglishTestType = 'IELTS' | 'TOEFL' | 'PTE' | 'Duolingo';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  dob?: string;
  nationality: string;
  state?: string;
  currentLevel: EducationLevel;
  targetLevel: TargetLevel;
  targetYear?: number;
  budgetMin?: number;
  budgetMax?: number;
  fieldInterests: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  normalisedGpa?: number;
  englishScoreType?: EnglishTestType;
  englishOverall?: number;
  englishSpeaking?: number;
  englishWriting?: number;
  englishReading?: number;
  englishListening?: number;
  workExperienceMonths: number;
  fieldInterests: string[];
  profileScore: number;
  lastComputed?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'application_deadline' | 'intake_open' | 'visa_update' | 'consultation_reminder' | 'general';
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface Consultation {
  id: string;
  userId: string;
  scheduledAt: string;
  durationMins: number;
  counsellorName: string;
  meetingLink?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  type: 'video' | 'phone' | 'whatsapp';
  preCallBrief?: Record<string, unknown>;
}

export interface TimeSlot {
  date: string;
  time: string;
  available: boolean;
}

export interface AlumniProfile {
  id: string;
  name: string;
  universityId: string;
  universityName: string;
  course: string;
  graduationYear: number;
  currentEmployer?: string;
  currentRole?: string;
  currentCity?: string;
  linkedinUrl?: string;
  isContactable: boolean;
  avatarUrl?: string;
}

export interface ForumPost {
  id: string;
  userId: string;
  authorName: string;
  topic: string;
  question: string;
  answer?: string;
  answeredBy?: string;
  isOfficialAnswer: boolean;
  upvotes: number;
  createdAt: string;
}

export interface CommunityGroup {
  id: string;
  name: string;
  platform: 'WhatsApp' | 'Telegram' | 'Instagram' | 'Facebook';
  members: number;
  joinUrl?: string;
  description?: string;
  category: 'general' | 'university' | 'regional' | 'jobs' | 'housing';
}
