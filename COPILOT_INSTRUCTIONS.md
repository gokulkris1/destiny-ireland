# 🤖 GitHub Copilot — Full Build Instructions
## Destiny Ireland Student Portal

> **READ THIS FILE FIRST, ENTIRELY, BEFORE WRITING ANY CODE.**
> This is your single source of truth. Every architectural decision, naming convention,
> API contract, and design token is defined here or in the referenced files.

---

## 0. What You Are Building

A cross-platform student guidance app for **Destiny Ireland** (destinyireland.in) —
an Irish education consultancy founded by Manmohan Kollipara. The app allows Indian
students to upload their academic documents, get AI-matched to Irish university courses,
navigate visa requirements, and book free consultations.

**Platforms:** Progressive Web App (React + Vite) · iOS App (Expo React Native) · Android App (Expo React Native)  
**Backend:** Node.js/Express microservices on Google Cloud Run  
**Database:** PostgreSQL (Cloud SQL)  
**Storage:** Google Cloud Storage (documents)  
**Auth:** Supabase Auth  

---

## 1. Repository Structure

```
destiny-ireland/
├── apps/
│   ├── web/                    ← React PWA (Vite)
│   └── mobile/                 ← Expo React Native (iOS + Android)
├── services/
│   ├── api/                    ← Node.js/Express API (main BFF)
│   └── document-processor/     ← Python OCR + grade extraction
├── packages/
│   ├── shared/                 ← Shared TypeScript types, constants, utils
│   └── ui/                     ← Shared React component library
├── database/
│   ├── migrations/             ← SQL migration files (in order)
│   └── seeds/                  ← Seed data for universities, courses
├── infrastructure/
│   ├── docker/                 ← Dockerfiles
│   ├── gcp/                    ← Cloud Run, Cloud SQL configs
│   └── scripts/                ← Deploy, DB setup scripts
├── docs/                       ← PRD, HLD, LLD, API spec
└── .github/workflows/          ← CI/CD pipelines
```

---

## 2. Tech Stack — Exact Versions

### Web App (`apps/web`)
```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^6.24.0",
  "vite": "^5.3.1",
  "@vitejs/plugin-react": "^4.3.1",
  "zustand": "^4.5.4",
  "@tanstack/react-query": "^5.49.2",
  "axios": "^1.7.2",
  "react-hook-form": "^7.52.1",
  "zod": "^3.23.8",
  "@hookform/resolvers": "^3.9.0",
  "react-dropzone": "^14.2.3",
  "framer-motion": "^11.3.2",
  "lucide-react": "^0.400.0",
  "tailwindcss": "^3.4.4",
  "@supabase/supabase-js": "^2.44.2",
  "react-hot-toast": "^2.4.1",
  "date-fns": "^3.6.0",
  "vite-plugin-pwa": "^0.20.1"
}
```

### Mobile App (`apps/mobile`)
```json
{
  "expo": "~51.0.14",
  "expo-router": "~3.5.14",
  "react-native": "0.74.2",
  "react-native-paper": "^5.12.3",
  "expo-document-picker": "~11.10.1",
  "expo-image-picker": "~15.0.5",
  "expo-file-system": "~17.0.1",
  "@react-navigation/native": "^6.1.17",
  "@react-navigation/bottom-tabs": "^6.5.20",
  "@react-navigation/stack": "^6.3.29",
  "zustand": "^4.5.4",
  "@tanstack/react-query": "^5.49.2",
  "expo-notifications": "~0.28.8",
  "expo-secure-store": "~13.0.2",
  "@supabase/supabase-js": "^2.44.2"
}
```

### API Service (`services/api`)
```json
{
  "express": "^4.19.2",
  "typescript": "^5.5.2",
  "pg": "^8.12.0",
  "drizzle-orm": "^0.31.4",
  "drizzle-kit": "^0.22.7",
  "@supabase/supabase-js": "^2.44.2",
  "zod": "^3.23.8",
  "jsonwebtoken": "^9.0.2",
  "multer": "^1.4.5-lts.1",
  "@google-cloud/storage": "^7.11.2",
  "bull": "^4.15.0",
  "ioredis": "^5.4.1",
  "cors": "^2.8.5",
  "helmet": "^7.1.0",
  "morgan": "^1.10.0",
  "dotenv": "^16.4.5",
  "axios": "^1.7.2",
  "node-cron": "^3.0.3",
  "@sendgrid/mail": "^8.1.3"
}
```

### Document Processor (`services/document-processor`)
```
google-cloud-documentai==2.24.0
google-cloud-storage==2.17.0
Pillow==10.4.0
pypdf2==3.0.1
pytesseract==0.3.13
fastapi==0.111.1
uvicorn==0.30.1
pydantic==2.8.2
sqlalchemy==2.0.31
psycopg2-binary==2.9.9
python-multipart==0.0.9
celery==5.4.0
redis==5.0.7
```

---

## 3. Environment Variables

### `services/api/.env`
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/destiny_ireland
DIRECT_URL=postgresql://user:password@localhost:5432/destiny_ireland

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_JWT_SECRET=your-jwt-secret

# Google Cloud
GCP_PROJECT_ID=destiny-ireland-prod
GCS_BUCKET_NAME=destiny-ireland-documents
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
GOOGLE_DOCUMENT_AI_PROCESSOR_ID=your-processor-id
GOOGLE_DOCUMENT_AI_LOCATION=eu

# Redis (for Bull queues)
REDIS_URL=redis://localhost:6379

# SendGrid
SENDGRID_API_KEY=SG.xxx
SENDGRID_FROM_EMAIL=noreply@destinyireland.in

# HubSpot CRM
HUBSPOT_API_KEY=your-hubspot-key

# App
PORT=3001
NODE_ENV=development
API_SECRET=your-256-bit-secret
CORS_ORIGINS=http://localhost:5173,https://app.destinyireland.in

# Calendly (consultation booking)
CALENDLY_API_KEY=your-calendly-key
CALENDLY_WEBHOOK_SECRET=your-webhook-secret
```

### `apps/web/.env`
```env
VITE_API_URL=http://localhost:3001/api/v1
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GCS_PUBLIC_URL=https://storage.googleapis.com/destiny-ireland-documents
VITE_CALENDLY_URL=https://calendly.com/destinyireland
VITE_WHATSAPP_NUMBER=353874062694
```

### `apps/mobile/.env`
```env
EXPO_PUBLIC_API_URL=http://localhost:3001/api/v1
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_WHATSAPP_NUMBER=353874062694
```

---

## 4. Brand & Design System

### Colours (use these EXACT values everywhere)
```typescript
export const COLORS = {
  // Primary — Irish Emerald Green
  primary: '#1B5E20',
  primary2: '#2E7D32',
  primary3: '#43A047',
  primaryLight: '#E8F5E9',
  primaryLight2: '#C8E6C9',

  // Accent — Destiny Gold
  gold: '#F9A825',
  goldDark: '#F57F17',
  goldLight: '#FFF8E1',

  // Neutrals
  dark: '#1A1A2E',
  textSecondary: '#546E7A',
  textLight: '#90A4AE',
  border: '#E0E0E0',
  bg: '#F0F4F8',
  surface: '#FFFFFF',

  // Semantic
  error: '#C62828',
  errorLight: '#FFEBEE',
  success: '#2E7D32',
  warning: '#F9A825',
  info: '#1565C0',
  infoLight: '#E3F2FD',
};
```

### Typography
```typescript
// Web: import from Google Fonts in index.html
// <link href="https://fonts.googleapis.com/css2?family=Raleway:wght@400;600;700;800&family=Nunito:wght@400;500;600;700&display=swap" rel="stylesheet">

export const TYPOGRAPHY = {
  fontHeading: "'Raleway', sans-serif",
  fontBody: "'Nunito', sans-serif",
  // Mobile: use system fonts with similar weights
};
```

### Tailwind Config (`apps/web/tailwind.config.ts`)
```typescript
import type { Config } from 'tailwindcss';
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#1B5E20', 2: '#2E7D32', 3: '#43A047', light: '#E8F5E9', light2: '#C8E6C9' },
        gold: { DEFAULT: '#F9A825', dark: '#F57F17', light: '#FFF8E1' },
        dark: '#1A1A2E',
      },
      fontFamily: {
        heading: ['Raleway', 'sans-serif'],
        body: ['Nunito', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        modal: '24px',
      },
    },
  },
  plugins: [],
} satisfies Config;
```

---

## 5. Database Schema

Run migrations in order from `database/migrations/`. Full schema in `database/migrations/001_initial.sql`.

### Core Tables Summary
```
users                  → auth + profile basics
student_profiles       → computed academic profile (GPA, IELTS, etc.)
academic_documents     → uploaded files + OCR results
universities           → all Irish HEIs
courses               → all programmes with fees, modules, cutoffs
eligibility_results   → cached match scores per student×course
shortlists            → student's saved courses
consultations         → booked counsellor sessions
notifications         → push/email notification log
```

See `database/migrations/001_initial.sql` for full DDL.

---

## 6. API Contract

**Base URL:** `/api/v1`  
**Auth:** Bearer token (Supabase JWT) in `Authorization` header  
**Content-Type:** `application/json` (except file upload endpoints which use `multipart/form-data`)

### Auth Endpoints
```
POST /auth/register          Body: {email, password, name, phone}
POST /auth/login             Body: {email, password}
POST /auth/google            Body: {idToken}
POST /auth/refresh           Body: {refreshToken}
DELETE /auth/logout
```

### Profile Endpoints
```
GET  /profile                → StudentProfile
PUT  /profile                Body: Partial<StudentProfile>
POST /profile/documents      multipart: {file, docType} → {uploadUrl, documentId}
GET  /profile/documents      → Document[]
DELETE /profile/documents/:id
POST /profile/recompute      → triggers eligibility recomputation
GET  /profile/score          → {score: number, missingItems: string[]}
```

### University Endpoints
```
GET  /universities           ?city=&search=&page=&limit=  → {data: University[], total}
GET  /universities/:id       → University (with course count)
GET  /universities/:id/courses → Course[]
```

### Course Endpoints
```
GET  /courses                ?field=&level=&intake=&feeMax=&search=&uniId=&page=&limit=
GET  /courses/:id            → CourseDetail (with modules)
GET  /courses/matched        → EligibilityResult[] (sorted by match score, auth required)
POST /courses/compare        Body: {courseIds: string[]} → CourseComparison
```

### Eligibility Endpoints
```
POST /eligibility/check      Body: {courseId, overrides?} → EligibilityResult
GET  /eligibility/results    → EligibilityResult[] (for auth user)
```

### Shortlist Endpoints
```
GET  /shortlist              → ShortlistItem[]
POST /shortlist              Body: {courseId, notes?}
DELETE /shortlist/:courseId
GET  /shortlist/export       ?format=pdf → PDF download
```

### Content Endpoints
```
GET  /content/visa-guide     → VisaGuideContent
GET  /content/cities         → CityGuide[]
GET  /content/cities/:slug   → CityGuide
GET  /content/community      → CommunityGroup[]
GET  /content/alumni         ?university=&year=&field= → AlumniProfile[]
GET  /content/forum          ?topic=&page= → ForumPost[]
POST /content/forum          Body: {topic, question} (auth required)
```

### Consultation Endpoints
```
GET  /consultations/slots    ?date= → TimeSlot[]
POST /consultations/book     Body: {date, time, type, notes}
PUT  /consultations/:id/cancel
GET  /consultations          → Consultation[] (auth user's)
```

### Webhook Endpoints
```
POST /webhooks/calendly      → Calendly booking webhook
POST /webhooks/document-processor → OCR completion callback
```

---

## 7. Shared TypeScript Types

Located in `packages/shared/src/types/`. Import as `@destiny/shared`.

```typescript
// packages/shared/src/types/index.ts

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
  createdAt: string;
}

export type EducationLevel = '10th' | '12th' | 'UG' | 'PG' | 'Working';
export type TargetLevel = 'UG' | 'PG' | 'PhD';
export type DocType = '10th' | '12th' | 'ug_year1' | 'ug_year2' | 'ug_year3' | 'ug_consolidated' | 'pg' | 'english_test' | 'work_exp';
export type MatchStatus = 'likely' | 'borderline' | 'unlikely';
export type UploadStatus = 'pending' | 'processing' | 'complete' | 'failed';

export interface StudentProfile {
  id: string;
  userId: string;
  normalisedGpa?: number;         // 0.0–4.0
  englishScoreType?: 'IELTS' | 'TOEFL' | 'PTE' | 'Duolingo';
  englishOverall?: number;
  englishSpeaking?: number;
  englishWriting?: number;
  englishReading?: number;
  englishListening?: number;
  workExperienceMonths: number;
  fieldInterests: string[];
  profileScore: number;           // 0–100
  lastComputed?: string;
}

export interface AcademicDocument {
  id: string;
  userId: string;
  docType: DocType;
  fileUrl: string;
  fileName: string;
  uploadStatus: UploadStatus;
  extractedScore?: number;        // normalised %
  extractedGrade?: string;
  boardOrUniversity?: string;
  yearOfPassing?: number;
  createdAt: string;
}

export interface University {
  id: string;
  name: string;
  shortName: string;
  city: string;
  website: string;
  logoUrl?: string;
  coverImageUrl?: string;
  qsRanking?: number;
  timesRanking?: number;
  totalStudents?: number;
  internationalStudentsPct?: number;
  applicationPortalUrl?: string;
  isQqiRecognised: boolean;
  courseCount?: number;
}

export interface Course {
  id: string;
  universityId: string;
  university?: University;
  name: string;
  nfqLevel: number;               // 6–10
  fieldOfStudy: string;
  subField: string;
  durationMonths: number;
  mode: 'full_time' | 'part_time' | 'online' | 'blended';
  annualFeeEur: number;
  totalFeeEur: number;
  intakes: string[];              // ['January', 'September']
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
}

export interface CourseModule {
  semester: number;
  modules: { code?: string; name: string; credits?: number }[];
}

export interface EligibilityResult {
  courseId: string;
  course?: Course;
  matchScore: number;             // 0–100
  matchStatus: MatchStatus;
  gapAnalysis: {
    gpaGap?: number;
    englishGap?: number;
    workExpGap?: number;
  };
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

export interface Consultation {
  id: string;
  userId: string;
  scheduledAt: string;
  durationMins: number;
  counsellorName: string;
  meetingLink?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  type: 'video' | 'phone' | 'whatsapp';
}

export interface TimeSlot {
  date: string;                   // ISO date
  time: string;                   // HH:MM
  available: boolean;
}

// API response wrappers
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}
```

---

## 8. Screen-by-Screen Build Spec

### Web App Routes (`apps/web/src/App.tsx`)
```
/                        → <LandingPage />           (public, SEO)
/onboarding             → <OnboardingFlow />         (3-step wizard)
/auth/login             → <LoginPage />
/auth/register          → <RegisterPage />
/auth/callback          → <AuthCallbackPage />       (OAuth redirect handler)
/app                    → <AppLayout />              (protected, has bottom nav)
  /app/home             → <HomePage />
  /app/profile          → <ProfilePage />
  /app/profile/upload   → <DocumentUploadPage />
  /app/explore          → <ExplorePage />
  /app/explore/domain/:domainId → <DomainPage />
  /app/explore/domain/:domainId/:subfield → <CourseListPage />
  /app/university/:id   → <UniversityDetailPage />
  /app/course/:id       → <CourseDetailPage />
  /app/shortlist        → <ShortlistPage />
  /app/visa             → <VisaGuidePage />
  /app/ireland          → <IrelandGuidePage />
  /app/ireland/:city    → <CityGuidePage />
  /app/community        → <CommunityPage />
  /app/community/alumni → <AlumniPage />
  /app/community/forum  → <ForumPage />
  /app/consult          → <ConsultPage />
  /app/notifications    → <NotificationsPage />
  /app/settings         → <SettingsPage />
```

### Mobile Navigation (`apps/mobile/src/navigation/`)
```
RootNavigator
├── AuthStack (not logged in)
│   ├── OnboardingScreen
│   ├── LoginScreen
│   └── RegisterScreen
└── AppTabs (logged in) — Bottom Tab Navigator
    ├── HomeTab → HomeScreen
    ├── ExploreTab → ExploreScreen
    │   └── (Stack) DomainScreen → SubDomainScreen → CourseListScreen → CourseDetailScreen
    ├── SavedTab → ShortlistScreen
    ├── IrelandTab → IrelandScreen → CityScreen
    └── CommunityTab → CommunityScreen → AlumniScreen / ForumScreen
    
+ Modal Stack (over tabs)
    ├── DocumentUploadModal
    ├── ProfileModal
    ├── VisaGuideModal
    └── ConsultModal
```

---

## 9. Component Architecture

### Shared UI Components (`packages/ui/src/`)
Build these first — all screens use them:

```
Button          props: variant(primary|secondary|outline|ghost), size(sm|md|lg), loading, icon
Card            props: padding, shadow, onPress
Badge           props: variant(green|gold|red|blue|gray), size
Input           props: label, error, hint, leftIcon, rightIcon
TextArea        props: label, error, rows
Select          props: label, options, error
ProgressBar     props: value(0-100), color, size
MatchBar        props: score(0-100) — auto-colours green/amber/red
Avatar          props: name, imageUrl, size
EmptyState      props: icon, title, description, action
LoadingSpinner  props: size, color
UploadZone      props: accept, maxSize, onUpload, status, progress, fileName
CourseCard      props: course, eligibility?, onPress, onShortlist
UniversityCard  props: university, onPress
StepRow         props: number, title, description
AccordionItem   props: title, children, defaultOpen
BottomSheet     props: isOpen, onClose, snapPoints, children
Toast           (use react-hot-toast)
```

---

## 10. State Management

Use **Zustand** with persistence via `zustand/middleware`.

### Store Structure (`packages/shared/src/store/`)

```typescript
// authStore.ts
interface AuthStore {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
}

// profileStore.ts
interface ProfileStore {
  profile: StudentProfile | null;
  documents: AcademicDocument[];
  profileScore: number;
  setProfile: (profile: StudentProfile) => void;
  addDocument: (doc: AcademicDocument) => void;
  updateDocument: (id: string, update: Partial<AcademicDocument>) => void;
}

// exploreStore.ts
interface ExploreStore {
  selectedDomain: string | null;
  selectedSubField: string | null;
  searchQuery: string;
  filters: CourseFilters;
  shortlist: string[];           // course IDs
  setDomain: (domain: string) => void;
  setSubField: (subField: string) => void;
  toggleShortlist: (courseId: string) => void;
  setFilters: (filters: Partial<CourseFilters>) => void;
}

// appStore.ts
interface AppStore {
  notifications: Notification[];
  hasUnread: boolean;
  markAllRead: () => void;
}
```

---

## 11. API Service Layer (`apps/web/src/utils/api.ts`)

```typescript
import axios from 'axios';
import { supabase } from './supabase';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 30000,
});

// Attach Supabase JWT to every request
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// Global error handling
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      // redirect to login
    }
    return Promise.reject(err.response?.data ?? err);
  }
);

export default api;
```

---

## 12. File Upload Flow

### Step 1 — Client requests signed URL
```typescript
// POST /api/v1/profile/documents
// Body: { docType: 'ug_consolidated', fileName: 'transcript.pdf', contentType: 'application/pdf' }
// Response: { uploadUrl: string, documentId: string }
```

### Step 2 — Client uploads directly to GCS
```typescript
await fetch(uploadUrl, {
  method: 'PUT',
  headers: { 'Content-Type': file.type },
  body: file,
});
```

### Step 3 — Client notifies API that upload is complete
```typescript
// PUT /api/v1/profile/documents/:documentId
// Body: { status: 'uploaded' }
// This triggers the OCR processing queue
```

### Step 4 — API publishes to Bull queue → Document Processor picks it up

### Step 5 — Document Processor (Python) runs OCR, extracts grades, calls back
```typescript
// POST /api/v1/webhooks/document-processor
// Body: { documentId, extractedScore, extractedGrade, boardOrUniversity, yearOfPassing, ocrRaw }
```

### Step 6 — API updates document, recomputes eligibility, pushes WebSocket event to client

### Validation Rules (enforce both client AND server side)
```
- Max file size: 10 MB
- Allowed types: application/pdf, image/jpeg, image/png, image/heic
- PDF: max 50 pages
- Image: min 300 DPI recommended (warn but don't block)
- File name: sanitise before storage (no spaces, special chars)
```

---

## 13. Eligibility Matching Algorithm

Implement in `services/api/src/services/eligibility.service.ts`:

```typescript
interface MatchInput {
  student: StudentProfile;
  course: Course;
}

function computeEligibility(input: MatchInput): EligibilityResult {
  const { student, course } = input;
  let score = 0;
  const gaps: EligibilityResult['gapAnalysis'] = {};

  // GPA Component — 40 points
  if (student.normalisedGpa !== undefined) {
    if (student.normalisedGpa >= course.minGpa) {
      score += 40;
    } else {
      const gap = course.minGpa - student.normalisedGpa;
      gaps.gpaGap = gap;
      score += Math.max(0, 40 - (gap * 20));
    }
  } else {
    score += 20; // partial credit when not yet entered
  }

  // English Proficiency — 30 points
  const ieltsEquiv = toIeltsEquivalent(student);
  if (ieltsEquiv !== undefined) {
    if (ieltsEquiv >= course.minIelts) {
      score += 30;
    } else {
      const gap = course.minIelts - ieltsEquiv;
      gaps.englishGap = gap;
      score += Math.max(0, 30 - (gap * 15));
    }
  } else {
    score += 15; // partial credit
  }

  // Work Experience — 15 points
  if (course.workExpRequiredMonths === 0) {
    score += 15;
  } else if (student.workExperienceMonths >= course.workExpRequiredMonths) {
    score += 15;
  } else {
    const gap = course.workExpRequiredMonths - student.workExperienceMonths;
    gaps.workExpGap = gap;
    score += Math.max(0, 15 - (gap / 6) * 5);
  }

  // Field Alignment — 15 points
  if (student.fieldInterests.some(f => course.fieldOfStudy.toLowerCase().includes(f.toLowerCase()))) {
    score += 15;
  } else if (student.fieldInterests.some(f => course.subField.toLowerCase().includes(f.toLowerCase()))) {
    score += 8;
  }

  const finalScore = Math.min(98, Math.max(5, Math.round(score)));
  const matchStatus: MatchStatus = finalScore >= 75 ? 'likely' : finalScore >= 50 ? 'borderline' : 'unlikely';

  return { courseId: course.id, matchScore: finalScore, matchStatus, gapAnalysis: gaps, computedAt: new Date().toISOString() };
}

function toIeltsEquivalent(profile: StudentProfile): number | undefined {
  if (!profile.englishOverall) return undefined;
  switch (profile.englishScoreType) {
    case 'IELTS': return profile.englishOverall;
    case 'TOEFL': return (profile.englishOverall - 32) / 9; // rough conversion
    case 'PTE': return profile.englishOverall / 10;         // rough
    case 'Duolingo': return profile.englishOverall / 25;    // rough
    default: return undefined;
  }
}
```

---

## 14. OCR Grade Extraction (Python)

`services/document-processor/src/extractor.py`

```python
# Use Google Document AI (preferred) or Tesseract fallback
# For Indian marksheets, extract:
# - Board/University name
# - Year of passing
# - Subject-wise marks (optional)
# - Total percentage OR CGPA

GRADE_NORMALISATION = {
    # CGPA (10-point) to GPA (4.0)
    "cgpa_10": lambda x: (x / 10) * 4,
    # Percentage to GPA (4.0)
    "percentage": lambda x: 4.0 if x >= 90 else 3.7 if x >= 85 else 3.3 if x >= 80 else 3.0 if x >= 75 else 2.7 if x >= 70 else 2.3 if x >= 65 else 2.0 if x >= 60 else 1.7 if x >= 55 else 1.3 if x >= 50 else 0.0,
    # CGPA (7-point) to GPA (4.0)  — common in some Indian universities
    "cgpa_7": lambda x: (x / 7) * 4,
}

# Keywords to detect grade type in OCR text
CGPA_PATTERNS = [r'cgpa[:\s]+(\d+\.?\d*)', r'cumulative gpa[:\s]+(\d+\.?\d*)']
PERCENTAGE_PATTERNS = [r'(\d+\.?\d*)\s*%', r'percentage[:\s]+(\d+\.?\d*)']
```

---

## 15. Seed Data

All seed data is in `database/seeds/`. The key files are:

- `001_universities.sql` — 15 Irish universities (see `docs/universities.json`)
- `002_courses.sql` — 200+ courses across all universities and fields
- `003_content.sql` — Visa guide, city guide, community groups content

The full seed data JSON files are in `docs/seed-data/`. Import order: universities → courses → content.

---

## 16. PWA Configuration

`apps/web/vite.config.ts`:
```typescript
import { VitePWA } from 'vite-plugin-pwa';

VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'Destiny Ireland',
    short_name: 'DestinyIE',
    description: 'Study in Ireland — Find your course, visa & community',
    theme_color: '#1B5E20',
    background_color: '#F0F4F8',
    display: 'standalone',
    orientation: 'portrait',
    start_url: '/app/home',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    runtimeCaching: [
      { urlPattern: /\/api\/v1\/universities/, handler: 'StaleWhileRevalidate', options: { cacheName: 'universities-cache', expiration: { maxAgeSeconds: 86400 } } },
      { urlPattern: /\/api\/v1\/courses/, handler: 'StaleWhileRevalidate', options: { cacheName: 'courses-cache', expiration: { maxAgeSeconds: 3600 } } },
    ],
  },
})
```

---

## 17. Docker Setup

### `infrastructure/docker/api.Dockerfile`
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY services/api/package*.json ./
RUN npm ci --only=production
COPY services/api/dist ./dist
COPY packages/shared/dist ./node_modules/@destiny/shared
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

### `infrastructure/docker/document-processor.Dockerfile`
```dockerfile
FROM python:3.11-slim
RUN apt-get update && apt-get install -y tesseract-ocr tesseract-ocr-eng && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY services/document-processor/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY services/document-processor/src ./src
EXPOSE 8000
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### `infrastructure/docker/docker-compose.yml`
```yaml
version: '3.9'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: destiny_ireland
      POSTGRES_USER: destiny
      POSTGRES_PASSWORD: local_dev_password
    ports: ["5432:5432"]
    volumes: [postgres_data:/var/lib/postgresql/data]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  api:
    build: { context: ../.. , dockerfile: infrastructure/docker/api.Dockerfile }
    ports: ["3001:3001"]
    environment:
      DATABASE_URL: postgresql://destiny:local_dev_password@postgres:5432/destiny_ireland
      REDIS_URL: redis://redis:6379
    depends_on: [postgres, redis]

  document-processor:
    build: { context: ../.. , dockerfile: infrastructure/docker/document-processor.Dockerfile }
    ports: ["8000:8000"]
    depends_on: [redis]

volumes:
  postgres_data:
```

---

## 18. CI/CD Pipeline

`.github/workflows/deploy.yml` — triggers on push to `main`:
1. Run `npm test` across all workspaces
2. Run `python -m pytest` in document-processor
3. Build Docker images
4. Push to Google Container Registry
5. Deploy to Cloud Run (`api` and `document-processor` services)
6. Build web app: `npm run build` in `apps/web`
7. Deploy web to Firebase Hosting or Cloud Storage + CDN

---

## 19. Key Implementation Notes for Copilot

1. **ALWAYS validate on both client and server.** Use Zod schemas in `packages/shared/src/schemas/` and import them in both the API and the web/mobile apps.

2. **NEVER store documents in the database.** Store only the GCS URL. All binary data goes to Cloud Storage.

3. **Protected routes**: The `AppLayout` component must check for an active Supabase session. If none, redirect to `/auth/login`. Use a `<RequireAuth>` wrapper component.

4. **Loading states**: Every API call must show a skeleton or spinner. Use `@tanstack/react-query` hooks — never raw `useEffect` for data fetching.

5. **Error boundaries**: Wrap each major screen in an `<ErrorBoundary>` that shows a friendly error card with a retry button.

6. **Accessibility**: All interactive elements must have `aria-label` when no visible text. Use semantic HTML (button, nav, main, section, h1-h3). Tab order must be logical.

7. **Mobile gestures**: On mobile, implement swipe-back navigation using `react-native-gesture-handler`. On web, support keyboard navigation.

8. **Optimistic updates**: Shortlist add/remove should be optimistic (update UI immediately, rollback on error).

9. **Image handling**: All university and course images should use `loading="lazy"` on web. On mobile use `expo-image` with blurhash placeholders.

10. **Internationalisation**: String literals go in `packages/shared/src/i18n/en.ts`. Structure for future Telugu/Hindi support even if only English is implemented now.

11. **Security**: 
    - Sanitise all user inputs
    - Use `helmet` middleware on the API
    - Rate limit auth endpoints (5 req/min)
    - Rate limit file uploads (10 req/hour per user)
    - Validate file MIME types server-side (don't trust Content-Type header)
    - CORS: only allow specific origins

12. **Analytics**: Every screen view and key action should fire an analytics event. Use `services/api/src/utils/analytics.ts` which wraps Mixpanel + Firebase. Events: `screen_view`, `doc_upload`, `course_viewed`, `shortlist_add`, `eligibility_check`, `consult_booked`.

---

## 20. Build Order (follow this sequence)

```
Phase 1 — Foundation (do these first)
  1. Set up monorepo root package.json + workspaces
  2. packages/shared — types, constants, theme, Zod schemas
  3. database/migrations — run all SQL migrations
  4. database/seeds — seed universities + courses
  5. services/api — auth + profile endpoints only
  6. apps/web — Vite scaffold, auth flow, protected layout

Phase 2 — Core Features
  7. packages/ui — all shared components
  8. Document upload flow (web + API + document-processor)
  9. Eligibility matching service
  10. University & Course Explorer (all 3 navigation modes)
  11. Course Detail page
  12. Shortlist feature

Phase 3 — Content Pages
  13. Visa Guide page
  14. Life in Ireland page
  15. Community page + forum
  16. Alumni directory

Phase 4 — Integrations & Polish
  17. Consultation booking (Calendly integration)
  18. Push notifications (FCM)
  19. PWA service worker + offline support
  20. apps/mobile — mirror web features in Expo

Phase 5 — Testing & Launch
  21. Unit tests (Jest)
  22. E2E tests (Playwright for web, Detox for mobile)
  23. Performance audit (Lighthouse ≥ 90)
  24. Security audit
  25. App Store submissions
```

---

## 21. Contact & Branding

```
Company:     Destiny Ireland
Founder:     Mr. Manmohan Kollipara
Website:     https://destinyireland.in
Email:       documents.destinyireland@gmail.com
WhatsApp IE: +353 87 406 2694
WhatsApp IN: +91 9299056822

Ireland Office:
  Radhrac An Chuain, Mullingar, N91YD30, Ireland

India Offices:
  Guntur: 1st Floor, Satyakarsha Complex, Main Road, Lakshmipuram, Guntur, AP 522007
  Vizag:  Plot No.24/8A, MVP Sector 3, Visakhapatnam, AP 530017
  Vijayawada: Same as Guntur address

Social:
  Facebook:  https://www.facebook.com/profile.php?id=61555021321990
  Instagram: https://www.instagram.com/destinyirelandindia/

Tagline: "Study in Ireland – A World of Opportunities Awaits You!"
USP: "95% visa success rate · 11 years experience · Free consultation"
```

---

*End of Copilot Instructions. Start building from Phase 1.*
