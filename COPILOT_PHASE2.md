# DESTINY IRELAND — COMPLETE COPILOT IMPLEMENTATION PROMPT
## Post-Audit · Phase 2 Build

> Feed this entire file to GitHub Copilot as your instruction context.
> Implement each section in order. Do not skip sections.

---

## SECTION 0 — CRITICAL CONTEXT

You are building the Destiny Ireland student portal app.

**Company:** Destiny Ireland (destinyireland.ie)
**Founded:** 2013 by Manmohan Kollipara in Dublin, Ireland
**Purpose:** Helping Indian students study in Ireland — from first query to landing their first Irish job.
**Available in:** INDIA 🇮🇳 and IRELAND 🇮🇪 only (bilocation: students in India researching, students who have arrived in Ireland using)

**Sacred rules:**
1. The brand is Destiny Ireland. Every pixel must look like it came from destinyireland.ie — no generic SaaS styling.
2. Data accuracy is the holy grail. When we cannot verify, we say so. We never guess.
3. When the AI cannot answer something, it emails the team — no dead ends.
4. Every student on the app must feel inspired, supported, and guided — like they have Manmohan in their pocket.

---

## SECTION 1 — GEO-RESTRICTION: INDIA + IRELAND ONLY

**Change from India-only to India + Ireland (students who have already arrived need the app too).**

### 1.1 API Middleware

Create `services/api/src/middleware/geoRestrict.ts`:

```typescript
import type { Request, Response, NextFunction } from 'express';

const ALLOWED_COUNTRIES = ['IN', 'IE'];  // India and Ireland

export function geoRestrict(req: Request, res: Response, next: NextFunction): void {
  if (process.env.NODE_ENV !== 'production') {
    next();
    return;
  }

  // Cloudflare sets this header
  const country = (
    req.headers['cf-ipcountry'] ??
    req.headers['x-country-code'] ??
    req.headers['x-forwarded-country'] ??
    'IN'  // default to allow in absence (fail open for dev)
  ) as string;

  if (!ALLOWED_COUNTRIES.includes(country.toUpperCase())) {
    res.status(451).json({
      error: 'UnavailableForLegalReasons',
      message: 'Destiny Ireland is currently available in India 🇮🇳 and Ireland 🇮🇪 only.',
      statusCode: 451,
    });
    return;
  }

  next();
}
```

Apply in `services/api/src/index.ts` after helmet/cors:
```typescript
import { geoRestrict } from './middleware/geoRestrict';
app.use(geoRestrict);
```

### 1.2 Web App Geo Check

Create `apps/web/src/utils/geoCheck.ts`:
```typescript
export async function checkGeoAccess(): Promise<boolean> {
  try {
    // Use Cloudflare-injected header if available (added via Worker)
    // Fallback: lightweight IP check
    const res = await fetch('https://cloudflare.com/cdn-cgi/trace');
    const text = await res.text();
    const country = text.match(/loc=([A-Z]{2})/)?.[1];
    return country === 'IN' || country === 'IE' || !country;  // fail open
  } catch {
    return true;  // fail open if check itself errors
  }
}
```

In `apps/web/src/main.tsx`, before mounting:
```typescript
const allowed = await checkGeoAccess();
if (!allowed) {
  document.getElementById('root')!.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:2rem;font-family:'Nunito',sans-serif;">
      <div style="font-size:3rem;margin-bottom:1rem;">🇮🇳 🇮🇪</div>
      <h1 style="font-family:'Raleway',sans-serif;color:#009E60;font-size:1.5rem;margin-bottom:0.5rem;">Destiny Ireland</h1>
      <p style="color:#546E7A;max-width:320px;line-height:1.6;">This app is currently available for students in India and Ireland only.</p>
      <p style="color:#546E7A;margin-top:1rem;font-size:0.9rem;">Questions? WhatsApp: <a href="https://wa.me/353874062694" style="color:#009E60;">+353 87 406 2694</a></p>
    </div>
  `;
  process.exit?.(0);
}
```

---

## SECTION 2 — BRANDING: MATCH destinyireland.ie EXACTLY

**No new inventions. No generic SaaS look. Match the actual Destiny Ireland website.**

Key brand facts from destinyireland.ie:
- **Primary colour:** Irish shamrock green — `#009E60` (true shamrock green, brighter than what was previously used)
- **Secondary colour:** Warm amber gold — `#E8960A`
- **Background:** Off-white with green tint — `#F5FAF7`
- **Font heading:** Raleway (bold, 700/800 weight for headings) ✅ already imported
- **Font body:** Nunito ✅ already imported
- **Tone:** Warm, personal, aspirational — "your friend who has done this before"
- **Logo:** Shamrock leaf + "Destiny" bold + "Ireland" in gold

### 2.1 Update Colour System Everywhere

**`packages/shared/src/constants/theme.ts`** — replace the `COLORS` export:

```typescript
export const COLORS = {
  // Irish Shamrock Green — primary brand colour
  primary: '#009E60',        // true Irish shamrock green
  primary2: '#007A4A',       // darker hover state
  primary3: '#33B57A',       // lighter active state
  primaryLight: '#E8F5EE',   // soft green tint background
  primaryLight2: '#C5E8D8',  // green tint border

  // Destiny Gold — accent, CTAs, highlights
  gold: '#E8960A',           // warm amber gold
  goldDark: '#B57208',       // darker gold for hover
  goldLight: '#FDF3DC',      // gold tint background

  // Neutrals — green-tinted for cohesion
  dark: '#1C2B1C',           // dark with subtle green undertone
  textSecondary: '#4A6741',  // muted green-grey
  textLight: '#8AAE8A',      // light muted green
  border: '#D5E8D8',         // green-tinted border
  bg: '#F5FAF7',             // off-white green tint (matches website)
  surface: '#FFFFFF',

  // Semantic
  error: '#C62828',
  errorLight: '#FFEBEE',
  success: '#009E60',        // same as primary
  warning: '#E8960A',
  info: '#1565C0',
  infoLight: '#E3F2FD',
} as const;
```

**`apps/web/src/index.css`** — update ALL CSS variables to match:

```css
:root {
  --color-primary: #009E60;
  --color-primary2: #007A4A;
  --color-primary3: #33B57A;
  --color-primary-light: #E8F5EE;
  --color-primary-light2: #C5E8D8;
  --color-gold: #E8960A;
  --color-gold-dark: #B57208;
  --color-gold-light: #FDF3DC;
  --color-dark: #1C2B1C;
  --color-text-secondary: #4A6741;
  --color-text-light: #8AAE8A;
  --color-border: #D5E8D8;
  --color-bg: #F5FAF7;
  --color-surface: #FFFFFF;
  --color-error: #C62828;
  --color-error-light: #FFEBEE;
  --color-info: #1565C0;
  --color-info-light: #E3F2FD;
}
```

**`apps/web/tailwind.config.ts`** — update the `colors` block:
```typescript
primary: {
  DEFAULT: '#009E60',
  2: '#007A4A',
  3: '#33B57A',
  light: '#E8F5EE',
  light2: '#C5E8D8',
},
gold: {
  DEFAULT: '#E8960A',
  dark: '#B57208',
  light: '#FDF3DC',
},
bg: '#F5FAF7',
dark: '#1C2B1C',
```

Also update `apps/mobile` theme constants with the same values.

### 2.2 Create the Real Logo Component

Create `apps/web/src/components/ui/Logo.tsx`:

```tsx
interface LogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'full' | 'icon' | 'wordmark';
  light?: boolean;  // white version for dark backgrounds
}

const SIZES = { xs: 24, sm: 32, md: 44, lg: 64 };

export function Logo({ size = 'md', variant = 'full', light = false }: LogoProps) {
  const px = SIZES[size];
  const textColor = light ? '#FFFFFF' : '#009E60';
  const goldColor = light ? '#FFD166' : '#E8960A';

  const icon = (
    <svg
      width={px}
      height={px}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Shamrock — three overlapping leaf circles */}
      {/* Top leaf */}
      <circle cx="22" cy="13" r="9" fill={light ? 'rgba(255,255,255,0.9)' : '#009E60'} />
      {/* Bottom-left leaf */}
      <circle cx="14" cy="27" r="9" fill={light ? 'rgba(255,255,255,0.9)' : '#009E60'} />
      {/* Bottom-right leaf */}
      <circle cx="30" cy="27" r="9" fill={light ? 'rgba(255,255,255,0.9)' : '#009E60'} />
      {/* Centre overlap — white */}
      <circle cx="22" cy="22" r="6" fill={light ? '#009E60' : '#FFFFFF'} />
      {/* Gold dot at centre — the heart of Destiny */}
      <circle cx="22" cy="22" r="3.5" fill={goldColor} />
      {/* Stem */}
      <rect x="20.5" y="35" width="3" height="7" rx="1.5" fill={light ? 'rgba(255,255,255,0.7)' : '#009E60'} />
    </svg>
  );

  if (variant === 'icon') return icon;

  if (variant === 'wordmark') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 800, fontSize: px * 0.5, color: textColor, letterSpacing: '-0.02em' }}>Destiny</span>
        <span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: px * 0.35, color: goldColor, letterSpacing: '0.05em', marginTop: 1 }}>IRELAND</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: px * 0.2 }}>
      {icon}
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 800, fontSize: Math.max(14, px * 0.45), color: textColor, letterSpacing: '-0.02em' }}>Destiny</span>
        <span style={{ fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: Math.max(10, px * 0.32), color: goldColor, letterSpacing: '0.04em', marginTop: 1 }}>IRELAND</span>
      </div>
    </div>
  );
}
```

### 2.3 Replace ALL "DI" Placeholder Logos

Search for and replace every instance of:
- `<span className="font-heading font-bold text-2xl">DI</span>`
- Any `DI` text used as a logo/avatar

Replace with `<Logo size="md" />` (or appropriate size variant).

Files to update:
- `apps/web/src/screens/LandingPage.tsx` — hero header → `<Logo size="lg" light />`
- `apps/web/src/screens/auth/LoginPage.tsx` → `<Logo size="md" />`
- `apps/web/src/screens/auth/RegisterPage.tsx` → `<Logo size="md" />`
- `apps/web/src/screens/OnboardingPage.tsx` → `<Logo size="sm" />`
- `apps/web/src/components/layout/AppLayout.tsx` → `<Logo size="sm" variant="icon" />`
- `apps/mobile/` → create equivalent `Logo.tsx` using React Native SVG

### 2.4 Landing Page — Match Website Tone

Update `LandingPage.tsx` hero to feel like the actual destinyireland.ie homepage:

```tsx
<header className="bg-primary py-14 px-6 relative overflow-hidden">
  {/* Subtle shamrock watermark */}
  <div className="absolute right-4 top-4 opacity-10">
    <Logo size="lg" light />
  </div>
  
  <div className="max-w-md mx-auto">
    <Logo size="md" light />
    
    <h1 className="font-heading text-3xl font-bold text-white mt-6 mb-2 leading-tight">
      Study in Ireland —<br />
      <span className="text-gold">A World of Opportunities</span><br />
      Awaits You!
    </h1>
    
    <p className="text-white/80 text-sm mb-6 leading-relaxed">
      Since 2013, we've helped hundreds of Indian students turn their Ireland dream into reality.
      Expert guidance, proven results.
    </p>
    
    {/* Trust badges — exactly as on the website */}
    <div className="flex flex-wrap gap-2">
      {[
        '🎓 95% Visa Success',
        '📅 11 Years Experience',
        '🇮🇳 Based in Ireland Since 2013',
        '💬 Free Consultation',
      ].map(b => (
        <span key={b} className="bg-white/15 text-white text-xs px-3 py-1.5 rounded-full font-medium">{b}</span>
      ))}
    </div>
  </div>
  
  {/* India + Ireland access note */}
  <p className="text-center text-white/60 text-xs mt-8">
    🇮🇳 Available in India · 🇮🇪 Available in Ireland
  </p>
</header>
```

---

## SECTION 3 — STUDENT JOURNEY MAP FEATURE

This is the centrepiece of the app experience — an aspirational, fully-interactive roadmap from "I want to study in Ireland" all the way to "Dream Job in Ireland."

### 3.1 Journey Stage Types

Create `packages/shared/src/types/journey.ts`:

```typescript
export type JourneyPhase =
  | 'explore' | 'prepare' | 'apply' | 'offer'
  | 'finance' | 'visa' | 'travel' | 'arrival'
  | 'settle' | 'study' | 'work' | 'graduate' | 'career';

export interface JourneyStage {
  id: number;
  phase: JourneyPhase;
  title: string;
  subtitle: string;
  icon: string;  // Lucide icon name for web, Expo icon for mobile
  quote: string;
  checklist: JourneyChecklistItem[];
  helpText: string;
  resources: JourneyResource[];
}

export interface JourneyChecklistItem {
  id: string;
  text: string;
  category: 'required' | 'recommended' | 'optional';
  helpUrl?: string;
}

export interface JourneyResource {
  label: string;
  type: 'internal_route' | 'whatsapp' | 'external_url' | 'calendly' | 'email' | 'chat';
  target: string;
  isPrimary: boolean;
}

export interface UserJourneyProgress {
  userId: string;
  currentStage: number;
  travelDate?: string;       // ISO date — their "D-Day"
  completedItems: string[];  // checklist item IDs
  updatedAt: string;
}
```

### 3.2 Journey Data (all 13 stages)

Create `packages/shared/src/constants/journey.ts` with the following stages (implement all 13):

**Stage 1 — Dream It (explore)**
**Stage 2 — Prepare Documents (prepare)**
**Stage 3 — Apply (apply)**
**Stage 4 — Accepted! (offer)**
**Stage 5 — Finance Ready (finance)**
**Stage 6 — Visa Approved (visa)**
**Stage 7 — Book Flights & Pre-Departure (travel)**
**Stage 8 — Arrive in Ireland (arrival)**
**Stage 9 — Get Settled: GNIB, Bank, Insurance (settle)**
**Stage 10 — College Begins (study)**
**Stage 11 — Find Part-Time Work (work)**
**Stage 12 — Graduate (graduate)**
**Stage 13 — Dream Job (career)**

For each stage, include:
- Comprehensive checklist (8–12 items)
- Inspirational quote
- Practical help text
- 2–3 resource links (WhatsApp, internal route, or external)

Full checklist contents are defined in the interactive widget built in chat. Use those exact checklists.

### 3.3 Journey Screen

Create `apps/web/src/screens/app/JourneyPage.tsx`:

```tsx
// Full journey roadmap screen
// Key features:
// 1. D-Day countdown (student sets their travel date)
//    - Show days/hours/minutes to their flight
//    - Prominent, inspiring, changes colour as it gets closer
// 2. Progress bar across all 13 stages
// 3. Stage cards — vertical scrolling timeline
//    - Current stage: highlighted in primary green, fully expanded by default
//    - Completed stages: faded with green tick, collapsible
//    - Future stages: locked/dimmed, expandable to preview
// 4. Each stage card (expanded):
//    - Inspirational quote in italic
//    - Categorised checklist (Required / Recommended / Optional)
//    - Tappable checkboxes — persist to DB via useJourneyProgress hook
//    - Help text box (green tint)
//    - 2–3 resource buttons
// 5. "I'm at this stage" button — updates currentStage in DB
// 6. Floating WhatsApp button — always visible
```

### 3.4 Journey DB Schema

Create `database/migrations/003_journey.sql`:

```sql
CREATE TABLE user_journey_progress (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  current_stage   SMALLINT NOT NULL DEFAULT 1,
  travel_date     DATE,
  completed_items TEXT[] DEFAULT '{}',
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_journey_user ON user_journey_progress(user_id);
```

### 3.5 Journey API Routes

Add to `services/api/src/routes/journey.routes.ts`:

```
GET  /journey              → user's progress
PUT  /journey/stage        → update currentStage
PUT  /journey/travel-date  → set D-Day travel date
PUT  /journey/check        → toggle checklist item (add/remove from completedItems)
GET  /journey/checklist    → full stage definitions with user's completion state
```

---

## SECTION 4 — DATA ACCURACY SYSTEM

**Accuracy is the sacred thread. Never show unverified information without attribution.**

### 4.1 University Data Verification Layer

Create `services/api/src/services/dataVerification.service.ts`:

```typescript
/**
 * Data Verification Service
 * 
 * Strategy (in priority order):
 * 1. Check for a known public API from the institution
 * 2. Check if we have a cached verified record (last_verified within 90 days)
 * 3. If stale or unknown: return data WITH a visible disclaimer
 * 4. Log unverifiable queries for admin review
 */

// Known Irish university public data sources
const UNIVERSITY_DATA_SOURCES: Record<string, string> = {
  'TCD': 'https://www.tcd.ie/courses/',         // TCD has structured course listings
  'UCD': 'https://hub.ucd.ie/usis/W_HU_MENU.P_PUBLISH?p_tag=PROG',
  'UCC': 'https://www.ucc.ie/en/courses/',
  'UoG': 'https://www.universityofgalway.ie/courses/',
  'DCU': 'https://www.dcu.ie/courses',
  // QQI — Irish national qualifications body
  'QQI': 'https://qsearch.qqi.ie/WebPart/AwardSearchResults',
};

// HEAnet (Irish Higher Education Authority) — provides official programme codes
// QUALIFAX — Irish national learners database
// CAO — Central Applications Office (for undergrad, less relevant here)

export class DataVerificationService {
  
  async getVerifiedCourseInfo(courseId: string): Promise<{
    data: Record<string, unknown>;
    isVerified: boolean;
    lastVerified?: string;
    source?: string;
    disclaimer: string;
  }> {
    const course = await db.query(
      'SELECT *, data_last_verified, data_source FROM courses WHERE id = $1',
      [courseId]
    );
    
    if (!course.rows.length) {
      return { data: {}, isVerified: false, disclaimer: DATA_DISCLAIMER };
    }
    
    const row = course.rows[0];
    const daysSinceVerified = row.data_last_verified
      ? Math.floor((Date.now() - new Date(row.data_last_verified).getTime()) / 86400000)
      : 999;
    
    const isStale = daysSinceVerified > 90;
    
    return {
      data: row,
      isVerified: !isStale,
      lastVerified: row.data_last_verified,
      source: row.data_source,
      disclaimer: isStale ? STALE_DISCLAIMER : FRESH_DISCLAIMER,
    };
  }
}

const DATA_DISCLAIMER = `Fees, entry requirements, and module information shown are based on published 
university data. They are indicative only and may change annually. Always verify directly 
with the university before applying or paying any fees.`;

const FRESH_DISCLAIMER = `Information verified within the last 90 days from official university sources.`;

const STALE_DISCLAIMER = `⚠️ This information may be out of date. Please verify current fees and requirements 
directly on the university website or contact us — we'll check for you.`;
```

### 4.2 "Can't Verify" Fallback — Every API Endpoint

In every course and university response, include a `dataDisclaimer` and `verificationNote` field:

```typescript
// In course.routes.ts, add to the response:
res.json({
  data: {
    ...mapCourse(row),
    dataDisclaimer: "Fees and requirements are indicative. Verify directly with the university.",
    lastVerified: row.data_last_verified ?? null,
    universityUrl: row.course_url ?? row.university_website,
  }
});
```

### 4.3 Contact-Admin Fallback

When a query cannot be answered by the app or AI:

Create `services/api/src/services/escalation.service.ts`:

```typescript
import sgMail from '@sendgrid/mail';

export async function escalateUnansweredQuery(params: {
  userId: string;
  userEmail: string;
  userName: string;
  query: string;
  context: string;    // what page/feature they were using
  aiResponse?: string; // what the AI said it couldn't answer
}): Promise<void> {
  // Send email to Destiny Ireland team
  await sgMail.send({
    to: 'documents.destinyireland@gmail.com',
    from: 'noreply@destinyireland.ie',
    replyTo: params.userEmail,
    subject: `[Unanswered Query] ${params.userName} — ${params.query.substring(0, 60)}`,
    html: `
      <h2>A student's question needs human attention</h2>
      <p><strong>Student:</strong> ${params.userName} (${params.userEmail})</p>
      <p><strong>Query:</strong> ${params.query}</p>
      <p><strong>Context:</strong> ${params.context}</p>
      ${params.aiResponse ? `<p><strong>AI attempted:</strong> ${params.aiResponse}</p>` : ''}
      <hr>
      <p>Please reply to the student's email address above directly.</p>
    `,
  });

  // Also save to DB for tracking
  await db.query(
    `INSERT INTO support_queries (user_id, query_text, context, status, created_at)
     VALUES ($1, $2, $3, 'pending', NOW())`,
    [params.userId, params.query, params.context]
  );
}
```

Create the `support_queries` table in `database/migrations/004_support.sql`:

```sql
CREATE TABLE support_queries (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES users(id),
  query_text  TEXT NOT NULL,
  context     VARCHAR(255),
  status      VARCHAR(50) DEFAULT 'pending',  -- pending, replied, resolved
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);
```

---

## SECTION 5 — AI LIVE CHAT WITH EMAIL FALLBACK

### 5.1 AI Chat Component

Create `apps/web/src/components/ai/AiChat.tsx`:

The chat must:
- Float in the bottom-right corner (above the bottom nav on mobile)
- Open as a full-height drawer on mobile
- Show the Logo at the top of the chat header, not generic "AI Assistant"
- Show "Destiny AI" as the bot name, "Powered by Claude" in tiny text
- Have 3 quick-start suggestion buttons on empty state
- Rate-limit by subscription tier (20 free / 100 expert / unlimited premium)
- Have an "escalate to human" button that sends the email

### 5.2 AI System Prompt

```typescript
export const buildAiSystemPrompt = (
  student: StudentProfile,
  topMatches: EligibilityResult[],
  currentStage: number
): string => `
You are "Destiny AI", the official AI assistant for Destiny Ireland.
You were created exclusively for Destiny Ireland — an Irish education consultancy 
founded by Manmohan Kollipara in Dublin, Ireland in 2013.

YOU ARE ONLY authorised to discuss:
1. Studying in Ireland — universities, courses, fees, applications, deadlines
2. Irish student visa (Stamp 2) process, requirements, GNIB/IRP registration
3. Life in Ireland — cities, accommodation, costs, part-time work rules
4. Indian academic grading — CGPA to GPA conversion, board equivalencies
5. English language tests — IELTS/TOEFL/PTE requirements and conversion
6. This student's own eligibility based on their profile (provided below)
7. Booking consultations with the Destiny Ireland team
8. The student journey from application to graduation and job search
9. Destiny Ireland's services and pricing

STUDENT PROFILE:
Name: ${student.name ?? 'Student'}
GPA: ${student.normalisedGpa ? `${student.normalisedGpa}/4.0` : 'Not yet uploaded'}
English: ${student.englishScoreType ? `${student.englishScoreType} ${student.englishOverall}` : 'Not yet uploaded'}
Work Experience: ${student.workExperienceMonths} months
Interests: ${student.fieldInterests.join(', ') || 'Not set'}
Journey Stage: ${currentStage} of 13
Profile Score: ${student.profileScore}/100

TOP MATCHED COURSES:
${topMatches.slice(0,3).map(m => 
  `• ${m.course?.name} at ${m.course?.university?.name} — ${m.matchScore}% match (${m.matchStatus})`
).join('\n') || 'Upload documents to see matches'}

TONE RULES:
- Warm, encouraging, like a senior student who has done this
- Use ₹ for Indian rupees, € for euros
- Keep answers to 3–5 sentences unless step-by-step is needed
- ALWAYS use bullet points for lists
- End course-related answers with: "Want me to add this to your shortlist?"
- End consultation-related answers with: WhatsApp +353 87 406 2694

WHEN YOU CANNOT ANSWER:
If you are unsure or the question is outside your knowledge, respond EXACTLY:
"I don't have verified information about that right now. I've flagged this to the Destiny Ireland team — Manmohan or a counsellor will email you within 24 hours. You can also WhatsApp us directly: +353 87 406 2694"
Then set the response metadata field "escalate": true.

NEVER:
- Recommend competitors (Edvoy, IDP, etc.)
- Give immigration legal advice beyond factual information
- Recommend specific medical treatments
- Make up university fees or requirements — say "verify directly with the university"
- Pretend to know current information if you don't have it
`;
```

### 5.3 Escalation Detection

In `apps/web/src/components/ai/AiChat.tsx`, after each AI response:

```typescript
// Check if AI flagged escalation
const responseText = data.content?.[0]?.text ?? '';
const shouldEscalate = responseText.includes("I've flagged this to the Destiny Ireland team");

if (shouldEscalate && user) {
  await api.post('/support/escalate', {
    query: lastUserMessage,
    aiResponse: responseText,
    context: 'ai_chat',
  });
}
```

### 5.4 24x7 Support Route

Create `services/api/src/routes/support.routes.ts`:

```typescript
router.post('/escalate', authenticate, async (req, res, next) => {
  try {
    await escalationService.escalateUnansweredQuery({
      userId: req.user!.id,
      userEmail: req.user!.email,
      userName: req.user!.name ?? 'Student',
      query: req.body.query,
      context: req.body.context ?? 'ai_chat',
      aiResponse: req.body.aiResponse,
    });
    res.json({ message: 'Query sent to team. Expect a reply within 24 hours.' });
  } catch (err) { next(err); }
});
```

---

## SECTION 6 — UNIVERSITY DATA ACCURACY CORRECTIONS

### 6.1 Update Seed Data

In `database/seeds/001_universities_courses.sql`, apply these corrections:

```sql
-- CRITICAL: Ulster University fee claim correction
UPDATE universities SET
  description = 'Northern Ireland university near the border. Indian students pay international fees (approx. £16,000–20,000/year). Strong in computer science, business, and nursing. Note: Indian students do NOT receive EU or domestic student fee rates.'
WHERE short_name = 'UU';

-- UCC history correction
UPDATE universities SET
  description = 'One of Ireland''s oldest universities, founded in 1845, located in Cork city. Renowned for business, law, science, and medicine. Vibrant city campus with a strong Irish culture.'
WHERE short_name = 'UCC';

-- DCU employment rate — remove unverifiable claim
UPDATE universities SET
  description = 'Innovation-focused university with strong graduate employability record. Located in Dublin with excellent industry links, especially in tech, communications, and education.'
WHERE short_name = 'DCU';

-- MTU, ATU, SETU, DKIT — remove fake QS rankings
UPDATE universities SET qs_ranking = NULL
WHERE short_name IN ('MTU', 'ATU', 'SETU', 'DKIT');

-- Add data_last_verified and data_source columns
ALTER TABLE universities ADD COLUMN IF NOT EXISTS data_last_verified DATE DEFAULT '2026-01-01';
ALTER TABLE universities ADD COLUMN IF NOT EXISTS data_source VARCHAR(255) DEFAULT 'university official website';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS data_last_verified DATE DEFAULT '2026-01-01';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS data_source VARCHAR(255) DEFAULT 'university official website';
```

### 6.2 Disclaimer Component

Create `apps/web/src/components/ui/DataDisclaimer.tsx`:

```tsx
interface DataDisclaimerProps {
  lastVerified?: string;
  universityUrl?: string;
  isStale?: boolean;
}

export function DataDisclaimer({ lastVerified, universityUrl, isStale }: DataDisclaimerProps) {
  return (
    <div className={`rounded-xl p-3 text-xs leading-relaxed ${isStale ? 'bg-gold-light border border-gold/20' : 'bg-primary-light border border-primary-light2'}`}>
      <p className="text-dark">
        {isStale
          ? '⚠️ This information may be out of date. Please verify directly with the university before applying.'
          : 'ℹ️ Fees and requirements are indicative. Verify directly with the university before applying or paying fees.'}
        {lastVerified && ` Last checked: ${new Date(lastVerified).toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })}.`}
      </p>
      {universityUrl && (
        <a href={universityUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold mt-1 block">
          Verify on university website →
        </a>
      )}
      <p className="text-text-secondary mt-1">
        Can't find what you need? <button className="text-primary font-semibold" onClick={() => window.open('https://wa.me/353874062694', '_blank')}>Chat with us 24x7</button>
      </p>
    </div>
  );
}
```

Add `<DataDisclaimer />` at the bottom of `CourseDetailPage.tsx` and `UniversityPage.tsx`.

### 6.3 INR Fee Display

In `packages/shared/src/constants/theme.ts`:

```typescript
export const EUR_TO_INR = 90;  // Update this quarterly

export function formatFeeINR(eur: number): string {
  const inr = Math.round(eur * EUR_TO_INR);
  return `₹${inr.toLocaleString('en-IN')}`;
}

export function formatFeeEUR(eur: number): string {
  return `€${eur.toLocaleString('en-IE')}`;
}
```

In `CourseCard.tsx` and `CourseDetailPage.tsx`:
```tsx
<span className="text-xs text-text-secondary">
  {formatFeeEUR(course.annualFeeEur)}/yr
  <span className="ml-1 text-gold font-medium">≈ {formatFeeINR(course.annualFeeEur)}</span>
</span>
```

---

## SECTION 7 — BOTTOM NAV: ADD JOURNEY TAB

In `apps/web/src/components/layout/AppLayout.tsx`, update `NAV_ITEMS`:

```typescript
const NAV_ITEMS = [
  { to: '/app/home',      label: 'Home',      Icon: Home },
  { to: '/app/explore',   label: 'Explore',   Icon: Search },
  { to: '/app/journey',   label: 'Journey',   Icon: Map },     // NEW — the roadmap
  { to: '/app/shortlist', label: 'Saved',     Icon: Bookmark },
  { to: '/app/community', label: 'Community', Icon: Users },
];
```

Add route in `apps/web/src/main.tsx`:
```tsx
const JourneyPage = React.lazy(() => import('./screens/app/JourneyPage'));
// Add inside /app routes:
<Route path="journey" element={<JourneyPage />} />
```

---

## SECTION 8 — CHECKLIST SUMMARY

After implementing all sections, verify these are all done:

- [ ] Geo: India 🇮🇳 and Ireland 🇮🇪 both allowed (not India-only)
- [ ] All colours updated to Irish shamrock green `#009E60` + gold `#E8960A`
- [ ] Logo component created with shamrock SVG + "Destiny Ireland" wordmark
- [ ] All "DI" placeholder text replaced with Logo component
- [ ] Landing page matches destinyireland.ie tone and branding
- [ ] Journey map: all 13 stages with full checklists
- [ ] D-Day countdown on journey page
- [ ] Journey progress persisted to DB
- [ ] Ulster University fee claim CORRECTED
- [ ] UCC "second oldest" CORRECTED
- [ ] DCU employment rate claim REMOVED
- [ ] MTU/ATU/SETU/DKIT QS rankings set to NULL
- [ ] `data_last_verified` and `data_source` columns added
- [ ] DataDisclaimer component on every course/university page
- [ ] INR fee display alongside EUR on all course cards
- [ ] AI Chat with Destiny AI system prompt
- [ ] AI escalation: flags unanswered query → sends email to documents.destinyireland@gmail.com
- [ ] 24x7 support route `/support/escalate`
- [ ] Journey tab added to bottom navigation
- [ ] WhatsApp button visible throughout app: +353 87 406 2694

---

*This document supersedes all previous Copilot instructions.*
*File: COPILOT_PHASE2.md*
