CREATE TABLE IF NOT EXISTS audio_reports (
  id BIGSERIAL PRIMARY KEY,
  source_text TEXT NOT NULL UNIQUE,
  context TEXT,
  reported_count INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audio_reports_status ON audio_reports (status);
