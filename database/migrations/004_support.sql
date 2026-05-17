CREATE TABLE IF NOT EXISTS support_queries (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES users(id),
  query_text  TEXT NOT NULL,
  context     VARCHAR(255),
  status      VARCHAR(50) DEFAULT 'pending',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);
