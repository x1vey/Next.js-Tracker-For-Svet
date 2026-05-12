-- 1. Ensure Clicks Table has the right columns
CREATE TABLE IF NOT EXISTS clicks (
  id              SERIAL PRIMARY KEY,
  utm_id          VARCHAR(100),
  utm_source      VARCHAR(100),
  utm_type        VARCHAR(50),
  ip              VARCHAR(45),
  user_agent      TEXT,
  referrer        TEXT,
  date_str        CHAR(8),
  recorded_at     TIMESTAMPTZ DEFAULT now()
);

-- Add columns if they don't exist (in case table was created with old schema)
ALTER TABLE clicks ADD COLUMN IF NOT EXISTS utm_id VARCHAR(100);
ALTER TABLE clicks ADD COLUMN IF NOT EXISTS utm_source VARCHAR(100);
ALTER TABLE clicks ADD COLUMN IF NOT EXISTS utm_type VARCHAR(50);
ALTER TABLE clicks ADD COLUMN IF NOT EXISTS ip VARCHAR(45);
ALTER TABLE clicks ADD COLUMN IF NOT EXISTS user_agent TEXT;
ALTER TABLE clicks ADD COLUMN IF NOT EXISTS referrer TEXT;
ALTER TABLE clicks ADD COLUMN IF NOT EXISTS date_str CHAR(8);

-- 2. Create Trackers Table (to register UTM links)
CREATE TABLE IF NOT EXISTS trackers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  utm_id          VARCHAR(100) NOT NULL,
  utm_source      VARCHAR(100) NOT NULL,
  landing_url     TEXT NOT NULL,
  video_url       TEXT,
  description     TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE(utm_id, utm_source)
);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_clicks_utm_id ON clicks (utm_id);
CREATE INDEX IF NOT EXISTS idx_clicks_date_str ON clicks (date_str);
CREATE INDEX IF NOT EXISTS idx_trackers_utm_id ON trackers (utm_id);
