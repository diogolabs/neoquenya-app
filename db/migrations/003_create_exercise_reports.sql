CREATE TABLE IF NOT EXISTS exercise_reports (
  id BIGSERIAL PRIMARY KEY,
  exercise_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'lesson',
  prompt TEXT NOT NULL,
  expected_answer TEXT,
  note TEXT,
  locale TEXT NOT NULL DEFAULT 'pt-BR',
  reported_count INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (exercise_id, prompt)
);

CREATE INDEX IF NOT EXISTS idx_exercise_reports_status ON exercise_reports (status);
