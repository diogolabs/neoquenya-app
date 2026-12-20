CREATE TABLE IF NOT EXISTS audio_assets (
  id BIGSERIAL PRIMARY KEY,
  text_hash TEXT NOT NULL UNIQUE,
  source_text TEXT NOT NULL,
  audio_type TEXT NOT NULL CHECK (audio_type IN ('word', 'sentence')),
  source_ref TEXT,
  ipa_auto TEXT,
  ipa_override TEXT,
  voice_id TEXT NOT NULL DEFAULT 'fi-FI-NooraNeural',
  r2_key TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'dirty', 'error')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audio_assets_text_hash ON audio_assets (text_hash);
CREATE INDEX IF NOT EXISTS idx_audio_assets_status ON audio_assets (status);
CREATE INDEX IF NOT EXISTS idx_audio_assets_type_status ON audio_assets (audio_type, status);
