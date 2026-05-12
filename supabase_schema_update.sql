-- 1. Modify content_ideas
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS video_id VARCHAR(6);
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS category VARCHAR(100);
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS format VARCHAR(50) DEFAULT 'long-form';
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS publish_target DATE;
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS title_options TEXT[] DEFAULT '{}';
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS hook_draft TEXT;
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS internal_notes TEXT;
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS blocked BOOLEAN DEFAULT false;
ALTER TABLE content_ideas ADD COLUMN IF NOT EXISTS blocked_reason TEXT;

-- Generate existing video_ids if any (Optional - using md5 substring for unique short id)
UPDATE content_ideas SET video_id = substring(md5(id::text) from 1 for 6) WHERE video_id IS NULL;

-- 2. Modify thumbnails
ALTER TABLE thumbnails ADD COLUMN IF NOT EXISTS categories TEXT[] DEFAULT '{}';
ALTER TABLE thumbnails ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'draft';

CREATE TABLE IF NOT EXISTS card_thumbnails (
  card_id       UUID NOT NULL REFERENCES content_ideas(id) ON DELETE CASCADE,
  thumbnail_id  UUID NOT NULL REFERENCES thumbnails(id) ON DELETE CASCADE,
  PRIMARY KEY (card_id, thumbnail_id)
);

-- 3. Create clicks table for tracking
CREATE TABLE IF NOT EXISTS clicks (
  id          SERIAL PRIMARY KEY,
  vid         VARCHAR(6)   NOT NULL,   
  src         VARCHAR(50)  NOT NULL,   
  date_str    CHAR(8)      NOT NULL,   
  recorded_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_clicks_vid ON clicks (vid);
CREATE INDEX IF NOT EXISTS idx_clicks_date_str ON clicks (date_str);

-- 4. Create click_sessions for deduplication
CREATE TABLE IF NOT EXISTS click_sessions (
  session_key VARCHAR(100) PRIMARY KEY, -- format: "vid:fingerprint"
  vid         VARCHAR(6) NOT NULL,
  fingerprint VARCHAR(64) NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_click_sessions_expires ON click_sessions (expires_at);

-- 5. Create repurpose_tasks table
CREATE TABLE IF NOT EXISTS repurpose_tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id         UUID NOT NULL REFERENCES content_ideas(id) ON DELETE CASCADE,
  format          VARCHAR(50) NOT NULL,  
  status          VARCHAR(30) DEFAULT 'pending',  
  notes           TEXT,         
  utm_link        TEXT,         
  platform_url    TEXT,         
  created_at      TIMESTAMPTZ DEFAULT now()
);
