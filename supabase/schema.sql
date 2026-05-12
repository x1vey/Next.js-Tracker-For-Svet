-- ==========================================
-- 1. EXTENSIONS & SETUP
-- ==========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 2. CORE CONTENT ENGINE (Pipeline & Vault)
-- ==========================================

-- Content Ideas / Cards
CREATE TABLE IF NOT EXISTS public.content_ideas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'ideation' CHECK (status IN ('ideation', 'scripting', 'filming', 'editing', 'published')),
    video_url TEXT,
    doc_links TEXT[] DEFAULT '{}',
    asset_links TEXT[] DEFAULT '{}',
    position INTEGER DEFAULT 0,
    video_id TEXT UNIQUE, -- Internal Slug / YT ID
    category TEXT,
    format TEXT DEFAULT 'long-form',
    publish_target TIMESTAMP WITH TIME ZONE,
    title_options TEXT[] DEFAULT '{}',
    hook_draft TEXT,
    internal_notes TEXT,
    blocked BOOLEAN DEFAULT false,
    blocked_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Thumbnails (Lab & Vault)
CREATE TABLE IF NOT EXISTS public.thumbnails (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    idea_id UUID REFERENCES public.content_ideas(id) ON DELETE SET NULL,
    storage_path TEXT,
    label TEXT,
    is_selected BOOLEAN DEFAULT false,
    categories TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'shortlisted', 'approved', 'used')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Junction Table for Manual Thumbnail-to-Card associations
CREATE TABLE IF NOT EXISTS public.card_thumbnails (
    card_id UUID REFERENCES public.content_ideas(id) ON DELETE CASCADE,
    thumbnail_id UUID REFERENCES public.thumbnails(id) ON DELETE CASCADE,
    PRIMARY KEY (card_id, thumbnail_id)
);

-- ==========================================
-- 3. ANALYTICS & UTM TRACKING
-- ==========================================

-- Tracking Clicks
CREATE TABLE IF NOT EXISTS public.clicks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    vid TEXT NOT NULL,          -- utm_content / video_id
    src TEXT,                   -- utm_source
    date_str TEXT,              -- YYYYMMDD (Optimized for aggregation)
    type TEXT,                  -- Campaign type / medium
    ip TEXT,
    user_agent TEXT,
    referrer TEXT,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_clicks_vid ON public.clicks(vid);
CREATE INDEX IF NOT EXISTS idx_clicks_date ON public.clicks(date_str);

-- Session Deduplication (Anti-spam)
CREATE TABLE IF NOT EXISTS public.click_sessions (
    session_key TEXT PRIMARY KEY, -- "vid:fingerprint"
    vid TEXT,
    fingerprint TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Manual Redirect Mappings
CREATE TABLE IF NOT EXISTS public.video_mappings (
    utm_content TEXT PRIMARY KEY,
    destination_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- ==========================================
-- 4. SAVED COMBOS & REPURPOSING
-- ==========================================

-- Saved Combinations (Title + Thumbnail)
CREATE TABLE IF NOT EXISTS public.saved_combos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT,
    thumbnail_id UUID REFERENCES public.thumbnails(id) ON DELETE CASCADE,
    notes TEXT,
    rating INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Repurposing Tasks (Shorts/Clips)
CREATE TABLE IF NOT EXISTS public.repurpose_tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    card_id UUID REFERENCES public.content_ideas(id) ON DELETE CASCADE,
    format TEXT NOT NULL, -- e.g., 'short', 'reel', 'clip'
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'done')),
    notes TEXT,
    utm_link TEXT,
    platform_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- ==========================================
-- 5. STORAGE BUCKETS (Storage API)
-- ==========================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('thumbnails', 'thumbnails', true);

-- ==========================================
-- 6. SECURITY (RLS POLICIES)
-- ==========================================
ALTER TABLE public.content_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thumbnails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.card_thumbnails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.click_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_combos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repurpose_tasks ENABLE ROW LEVEL SECURITY;

-- Development Policy: Allow everything
-- (Restrict these before going to production!)
CREATE POLICY "Full Access" ON public.content_ideas FOR ALL USING (true);
CREATE POLICY "Full Access" ON public.thumbnails FOR ALL USING (true);
CREATE POLICY "Full Access" ON public.card_thumbnails FOR ALL USING (true);
CREATE POLICY "Full Access" ON public.clicks FOR ALL USING (true);
CREATE POLICY "Full Access" ON public.click_sessions FOR ALL USING (true);
CREATE POLICY "Full Access" ON public.video_mappings FOR ALL USING (true);
CREATE POLICY "Full Access" ON public.saved_combos FOR ALL USING (true);
CREATE POLICY "Full Access" ON public.repurpose_tasks FOR ALL USING (true);
