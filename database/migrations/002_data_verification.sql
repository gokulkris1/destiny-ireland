ALTER TABLE universities ADD COLUMN IF NOT EXISTS data_last_verified DATE DEFAULT '2026-01-01';
ALTER TABLE universities ADD COLUMN IF NOT EXISTS data_source VARCHAR(255) DEFAULT 'university official website';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS data_last_verified DATE DEFAULT '2026-01-01';
ALTER TABLE courses ADD COLUMN IF NOT EXISTS data_source VARCHAR(255) DEFAULT 'university official website';
