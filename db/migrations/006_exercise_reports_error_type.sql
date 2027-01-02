ALTER TABLE exercise_reports
  ADD COLUMN IF NOT EXISTS error_type TEXT NOT NULL DEFAULT 'other'
    CHECK (error_type IN ('wrong_answer', 'translation', 'grammar', 'typo', 'other'));
