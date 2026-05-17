-- Destiny Ireland — Database Migration 001
-- Run with: psql $DATABASE_URL -f database/migrations/001_initial.sql
-- PostgreSQL 15+

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for fast text search

-- ─────────────────────────────────────
-- ENUMS
-- ─────────────────────────────────────
CREATE TYPE education_level AS ENUM ('10th', '12th', 'UG', 'PG', 'Working');
CREATE TYPE target_level AS ENUM ('UG', 'PG', 'PhD');
CREATE TYPE doc_type AS ENUM ('10th', '12th', 'ug_year1', 'ug_year2', 'ug_year3', 'ug_consolidated', 'pg', 'english_test', 'work_exp');
CREATE TYPE upload_status AS ENUM ('pending', 'uploading', 'processing', 'complete', 'failed');
CREATE TYPE english_test_type AS ENUM ('IELTS', 'TOEFL', 'PTE', 'Duolingo');
CREATE TYPE match_status AS ENUM ('likely', 'borderline', 'unlikely');
CREATE TYPE course_mode AS ENUM ('full_time', 'part_time', 'online', 'blended');
CREATE TYPE consultation_status AS ENUM ('scheduled', 'completed', 'cancelled', 'no_show');
CREATE TYPE consultation_type AS ENUM ('video', 'phone', 'whatsapp');
CREATE TYPE notification_type AS ENUM ('application_deadline', 'intake_open', 'visa_update', 'consultation_reminder', 'general');
CREATE TYPE platform_type AS ENUM ('WhatsApp', 'Telegram', 'Instagram', 'Facebook');
CREATE TYPE community_category AS ENUM ('general', 'university', 'regional', 'jobs', 'housing');

-- ─────────────────────────────────────
-- USERS
-- ─────────────────────────────────────
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email           VARCHAR(255) UNIQUE NOT NULL,
  name            VARCHAR(255),
  phone           VARCHAR(30),
  dob             DATE,
  nationality     VARCHAR(100) NOT NULL DEFAULT 'India',
  state           VARCHAR(100),
  current_level   education_level,
  target_level    target_level,
  target_year     SMALLINT CHECK (target_year BETWEEN 2024 AND 2035),
  budget_min      INTEGER CHECK (budget_min >= 0),
  budget_max      INTEGER CHECK (budget_max >= 0),
  field_interests TEXT[] DEFAULT '{}',
  supabase_uid    UUID UNIQUE,        -- links to Supabase auth.users
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_supabase_uid ON users(supabase_uid);

-- ─────────────────────────────────────
-- STUDENT PROFILES (computed academic data)
-- ─────────────────────────────────────
CREATE TABLE student_profiles (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  normalised_gpa        DECIMAL(4,2) CHECK (normalised_gpa BETWEEN 0 AND 4),
  english_score_type    english_test_type,
  english_overall       DECIMAL(5,1),
  english_speaking      DECIMAL(5,1),
  english_writing       DECIMAL(5,1),
  english_reading       DECIMAL(5,1),
  english_listening     DECIMAL(5,1),
  work_experience_months INTEGER NOT NULL DEFAULT 0 CHECK (work_experience_months >= 0),
  field_interests       TEXT[] DEFAULT '{}',
  profile_score         SMALLINT NOT NULL DEFAULT 0 CHECK (profile_score BETWEEN 0 AND 100),
  last_computed         TIMESTAMPTZ,
  UNIQUE (user_id)
);

-- ─────────────────────────────────────
-- ACADEMIC DOCUMENTS
-- ─────────────────────────────────────
CREATE TABLE academic_documents (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doc_type             doc_type NOT NULL,
  file_url             TEXT NOT NULL,
  file_name            VARCHAR(255) NOT NULL,
  file_size_bytes      INTEGER,
  upload_status        upload_status NOT NULL DEFAULT 'pending',
  ocr_raw              JSONB,
  extracted_score      DECIMAL(6,2),
  extracted_grade      VARCHAR(50),
  board_or_university  VARCHAR(255),
  year_of_passing      SMALLINT,
  ocr_confidence       DECIMAL(4,2),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_academic_docs_user_id ON academic_documents(user_id);
CREATE INDEX idx_academic_docs_doc_type ON academic_documents(doc_type);

-- ─────────────────────────────────────
-- UNIVERSITIES
-- ─────────────────────────────────────
CREATE TABLE universities (
  id                         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name                       VARCHAR(255) NOT NULL,
  short_name                 VARCHAR(50) NOT NULL,
  city                       VARCHAR(100) NOT NULL,
  province                   VARCHAR(100),
  website_url                TEXT,
  logo_url                   TEXT,
  cover_image_url            TEXT,
  qs_ranking                 INTEGER,
  times_ranking              INTEGER,
  total_students             INTEGER,
  international_students_pct DECIMAL(5,2),
  application_portal_url     TEXT,
  is_qqi_recognised          BOOLEAN NOT NULL DEFAULT TRUE,
  description                TEXT,
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_universities_city ON universities(city);
CREATE INDEX idx_universities_qs_ranking ON universities(qs_ranking);

-- ─────────────────────────────────────
-- COURSES
-- ─────────────────────────────────────
CREATE TABLE courses (
  id                         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  university_id              UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  name                       VARCHAR(255) NOT NULL,
  nfq_level                  SMALLINT NOT NULL CHECK (nfq_level BETWEEN 6 AND 10),
  field_of_study             VARCHAR(100) NOT NULL,
  sub_field                  VARCHAR(100) NOT NULL,
  duration_months            SMALLINT NOT NULL,
  mode                       course_mode NOT NULL DEFAULT 'full_time',
  annual_fee_eur             INTEGER NOT NULL,
  total_fee_eur              INTEGER NOT NULL,
  intakes                    TEXT[] NOT NULL DEFAULT '{}',
  min_gpa                    DECIMAL(4,2) NOT NULL,
  min_ielts                  DECIMAL(4,1) NOT NULL,
  min_pte                    SMALLINT,
  min_toefl                  SMALLINT,
  work_exp_required_months   SMALLINT NOT NULL DEFAULT 0,
  modules                    JSONB NOT NULL DEFAULT '[]',
  employment_rate            DECIMAL(5,2),
  avg_graduate_salary_eur    INTEGER,
  scholarship_available      BOOLEAN NOT NULL DEFAULT FALSE,
  scholarship_details        TEXT,
  application_deadline_jan   DATE,
  application_deadline_apr   DATE,
  application_deadline_sept  DATE,
  course_url                 TEXT,
  is_active                  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_courses_university_id ON courses(university_id);
CREATE INDEX idx_courses_field ON courses(field_of_study);
CREATE INDEX idx_courses_nfq ON courses(nfq_level);
CREATE INDEX idx_courses_fee ON courses(annual_fee_eur);
CREATE INDEX idx_courses_search ON courses USING gin(to_tsvector('english', name || ' ' || sub_field));

-- ─────────────────────────────────────
-- ELIGIBILITY RESULTS (cache)
-- ─────────────────────────────────────
CREATE TABLE eligibility_results (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id      UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  match_score    DECIMAL(5,2) NOT NULL,
  match_status   match_status NOT NULL,
  gap_analysis   JSONB NOT NULL DEFAULT '{}',
  improvement_tips TEXT[],
  computed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, course_id)
);

CREATE INDEX idx_eligibility_user_id ON eligibility_results(user_id);
CREATE INDEX idx_eligibility_score ON eligibility_results(match_score DESC);

-- ─────────────────────────────────────
-- SHORTLISTS
-- ─────────────────────────────────────
CREATE TABLE shortlists (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id  UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  notes      TEXT,
  added_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, course_id)
);

CREATE INDEX idx_shortlists_user_id ON shortlists(user_id);

-- ─────────────────────────────────────
-- CONSULTATIONS
-- ─────────────────────────────────────
CREATE TABLE consultations (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheduled_at     TIMESTAMPTZ NOT NULL,
  duration_mins    SMALLINT NOT NULL DEFAULT 30,
  counsellor_name  VARCHAR(255),
  meeting_link     TEXT,
  status           consultation_status NOT NULL DEFAULT 'scheduled',
  type             consultation_type NOT NULL DEFAULT 'video',
  pre_call_brief   JSONB,
  notes            TEXT,
  calendly_event_id TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_consultations_user_id ON consultations(user_id);
CREATE INDEX idx_consultations_scheduled_at ON consultations(scheduled_at);

-- ─────────────────────────────────────
-- NOTIFICATIONS
-- ─────────────────────────────────────
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  body        TEXT NOT NULL,
  type        notification_type NOT NULL DEFAULT 'general',
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  action_url  TEXT,
  fcm_sent    BOOLEAN NOT NULL DEFAULT FALSE,
  email_sent  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id, is_read);

-- ─────────────────────────────────────
-- COMMUNITY GROUPS
-- ─────────────────────────────────────
CREATE TABLE community_groups (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(255) NOT NULL,
  platform    platform_type NOT NULL,
  members     INTEGER,
  join_url    TEXT,
  description TEXT,
  category    community_category NOT NULL DEFAULT 'general',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order  SMALLINT DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────
-- ALUMNI
-- ─────────────────────────────────────
CREATE TABLE alumni (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             VARCHAR(255) NOT NULL,
  university_id    UUID REFERENCES universities(id),
  course           VARCHAR(255),
  graduation_year  SMALLINT,
  current_employer VARCHAR(255),
  current_role     VARCHAR(255),
  current_city     VARCHAR(100),
  linkedin_url     TEXT,
  avatar_url       TEXT,
  is_contactable   BOOLEAN NOT NULL DEFAULT TRUE,
  is_verified      BOOLEAN NOT NULL DEFAULT FALSE,
  user_id          UUID REFERENCES users(id),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_alumni_university ON alumni(university_id);
CREATE INDEX idx_alumni_year ON alumni(graduation_year);

-- ─────────────────────────────────────
-- FORUM POSTS
-- ─────────────────────────────────────
CREATE TABLE forum_posts (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES users(id),
  author_name       VARCHAR(255),
  topic             VARCHAR(50) NOT NULL,
  question          TEXT NOT NULL,
  answer            TEXT,
  answered_by       VARCHAR(255),
  is_official       BOOLEAN NOT NULL DEFAULT FALSE,
  upvotes           INTEGER NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_forum_topic ON forum_posts(topic);
CREATE INDEX idx_forum_search ON forum_posts USING gin(to_tsvector('english', question));

-- ─────────────────────────────────────
-- UPDATED_AT TRIGGER
-- ─────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_courses_updated BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_universities_updated BEFORE UPDATE ON universities FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_consultations_updated BEFORE UPDATE ON consultations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_forum_updated BEFORE UPDATE ON forum_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
