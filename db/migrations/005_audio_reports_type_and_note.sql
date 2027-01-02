ALTER TABLE audio_reports
  ADD COLUMN IF NOT EXISTS report_type TEXT NOT NULL DEFAULT 'missing'
    CHECK (report_type IN ('missing', 'pronunciation')),
  ADD COLUMN IF NOT EXISTS note TEXT;
