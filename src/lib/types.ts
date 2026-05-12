// ─── Content Engine Types ───────────────────────────────────────────────

export type PipelineStatus = 'ideation' | 'scripting' | 'filming' | 'editing' | 'published';

export interface ContentIdea {
  id: string;
  title: string;
  description: string;
  status: PipelineStatus;
  video_url: string;
  doc_links: string[];
  asset_links: string[];
  position: number;
  video_id: string;
  category?: string;
  format?: 'long-form' | 'short' | 'podcast-clip' | 'live' | string;
  publish_target?: string | null;
  title_options?: string[];
  hook_draft?: string;
  internal_notes?: string;
  blocked?: boolean;
  blocked_reason?: string;
  created_at: string;
  updated_at: string;
  thumbnails?: Thumbnail[];
}

export interface Thumbnail {
  id: string;
  idea_id: string | null;
  storage_path: string;
  public_url?: string;
  label: string;
  is_selected: boolean;
  categories: string[];
  status: 'draft' | 'shortlisted' | 'approved' | 'used';
  created_at: string;
}

export interface SavedCombo {
  id: string;
  title: string;
  thumbnail_id: string | null;
  thumbnail?: Thumbnail;
  notes: string;
  rating: number;
  created_at: string;
}

export interface RepurposeTask {
  id: string;
  card_id: string;
  format: string;
  status: 'pending' | 'in_progress' | 'done';
  notes?: string;
  utm_link?: string;
  platform_url?: string;
  created_at: string;
}

export interface Tracker {
  id: string;
  utm_id: string;
  utm_source: string;
  landing_url: string;
  video_url?: string;
  description?: string;
  created_at: string;
}

export const PIPELINE_COLUMNS: { key: PipelineStatus; label: string; color: string; icon: string }[] = [
  { key: 'ideation',  label: 'Ideation',  color: '#adc6ff', icon: '💡' },
  { key: 'scripting', label: 'Scripting', color: '#4edea3', icon: '✍️' },
  { key: 'filming',   label: 'Filming',   color: '#ffb786', icon: '🎬' },
  { key: 'editing',   label: 'Editing',   color: '#c4b5fd', icon: '✂️' },
  { key: 'published', label: 'Published', color: '#34d399', icon: '🚀' },
];
