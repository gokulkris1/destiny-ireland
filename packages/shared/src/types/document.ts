export type DocType =
  | '10th'
  | '12th'
  | 'ug_year1'
  | 'ug_year2'
  | 'ug_year3'
  | 'ug_consolidated'
  | 'pg'
  | 'english_test'
  | 'work_exp';

export type UploadStatus = 'pending' | 'uploading' | 'processing' | 'complete' | 'failed';

export interface AcademicDocument {
  id: string;
  userId: string;
  docType: DocType;
  fileUrl: string;
  fileName: string;
  fileSizeBytes?: number;
  uploadStatus: UploadStatus;
  ocrRaw?: Record<string, unknown>;
  extractedScore?: number;
  extractedGrade?: string;
  boardOrUniversity?: string;
  yearOfPassing?: number;
  createdAt: string;
}

export interface UploadRequest {
  docType: DocType;
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
}

export interface UploadResponse {
  uploadUrl: string;
  documentId: string;
  expiresAt: string;
}

export interface OcrResult {
  documentId: string;
  extractedScore?: number;
  extractedGrade?: string;
  boardOrUniversity?: string;
  yearOfPassing?: number;
  rawText?: string;
  confidence?: number;
  gradeType?: 'percentage' | 'cgpa_10' | 'cgpa_7' | 'gpa_4';
}

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  '10th': '10th Marksheet',
  '12th': '12th / Intermediate',
  'ug_year1': 'UG Year 1 Transcript',
  'ug_year2': 'UG Year 2 Transcript',
  'ug_year3': 'UG Year 3 Transcript',
  'ug_consolidated': 'UG Consolidated Transcript',
  'pg': 'PG Transcript',
  'english_test': 'English Test Score (IELTS / TOEFL / PTE)',
  'work_exp': 'Work Experience Letter',
};

export const DOC_TYPE_DESCRIPTIONS: Record<DocType, string> = {
  '10th': 'Board exam certificate with subject-wise marks',
  '12th': 'Intermediate/Higher Secondary certificate + marksheet',
  'ug_year1': 'Year 1 semester results',
  'ug_year2': 'Year 2 semester results',
  'ug_year3': 'Year 3 semester results',
  'ug_consolidated': 'All-years consolidated marksheet (preferred)',
  'pg': 'Postgraduate degree transcript',
  'english_test': 'Official score report — IELTS, TOEFL iBT, PTE Academic, or Duolingo',
  'work_exp': 'Employer letter on company letterhead',
};

export const ALLOWED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/heic'];
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
