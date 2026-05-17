CREATE TABLE IF NOT EXISTS user_journey_progress (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  current_stage   SMALLINT NOT NULL DEFAULT 1,
  travel_date     DATE,
  completed_items TEXT[] DEFAULT '{}',
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journey_user ON user_journey_progress(user_id);
