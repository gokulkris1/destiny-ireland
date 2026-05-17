export type MatchStatus = 'likely' | 'borderline' | 'unlikely';
export type CourseMode = 'full_time' | 'part_time' | 'online' | 'blended';
export type IntakeSeason = 'January' | 'April' | 'September';

export interface University {
  id: string;
  name: string;
  shortName: string;
  city: string;
  province?: string;
  websiteUrl: string;
  logoUrl?: string;
  coverImageUrl?: string;
  qsRanking?: number;
  timesRanking?: number;
  totalStudents?: number;
  internationalStudentsPct?: number;
  applicationPortalUrl?: string;
  isQqiRecognised: boolean;
  courseCount?: number;
  dataDisclaimer?: string;
  verificationNote?: string;
  lastVerified?: string;
  dataSource?: string;
  createdAt: string;
}

export interface CourseModule {
  semester: number;
  modules: { code?: string; name: string; credits?: number }[];
}

export interface Course {
  id: string;
  universityId: string;
  university?: University;
  name: string;
  nfqLevel: number;
  fieldOfStudy: string;
  subField: string;
  durationMonths: number;
  mode: CourseMode;
  annualFeeEur: number;
  totalFeeEur: number;
  intakes: IntakeSeason[];
  minGpa: number;
  minIelts: number;
  minPte?: number;
  minToefl?: number;
  workExpRequiredMonths: number;
  modules: CourseModule[];
  employmentRate?: number;
  avgGraduateSalaryEur?: number;
  scholarshipAvailable: boolean;
  scholarshipDetails?: string;
  applicationDeadlineJan?: string;
  applicationDeadlineApr?: string;
  applicationDeadlineSept?: string;
  courseUrl?: string;
  dataDisclaimer?: string;
  verificationNote?: string;
  lastVerified?: string;
  dataSource?: string;
  universityUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EligibilityResult {
  courseId: string;
  course?: Course;
  matchScore: number;
  matchStatus: MatchStatus;
  gapAnalysis: {
    gpaGap?: number;
    englishGap?: number;
    workExpGap?: number;
  };
  improvementTips?: string[];
  computedAt: string;
}

export interface ShortlistItem {
  id: string;
  userId: string;
  courseId: string;
  course?: Course;
  addedAt: string;
  notes?: string;
}

export interface CourseFilters {
  field?: string;
  subField?: string;
  nfqLevel?: number;
  intake?: IntakeSeason;
  feeMax?: number;
  feeMin?: number;
  durationMax?: number;
  city?: string;
  scholarshipOnly?: boolean;
  mode?: CourseMode;
  universityId?: string;
  search?: string;
}

export interface CourseComparison {
  courses: Course[];
  eligibility: Record<string, EligibilityResult>;
}

export interface CityGuide {
  city: string;
  slug: string;
  emoji: string;
  province: string;
  population: number;
  universities: string[];
  avgRentMin: number;
  avgRentMax: number;
  transportOptions: string[];
  description: string;
  highlights: string[];
  livingCostMonthly: {
    rent: string;
    food: string;
    transport: string;
    misc: string;
    total: string;
  };
}
