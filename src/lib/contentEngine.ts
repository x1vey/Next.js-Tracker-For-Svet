import { supabase, isMockMode } from "./supabase";
import type { ContentIdea, Thumbnail, SavedCombo, PipelineStatus } from "./types";

// ─── Content Ideas ──────────────────────────────────────────────────────

export async function getContentIdeas(): Promise<ContentIdea[]> {
  if (isMockMode) {
    return getMockIdeas();
  }
  
  try {
    console.log("Starting getContentIdeas fetch...");
    const { data, error } = await supabase
      .from("content_ideas")
      .select("*")
      .order("position", { ascending: true });

    if (error) {
      console.error("Error fetching content ideas (Supabase Error):", error.message || error);
      const mock = getMockIdeas();
      console.log("Falling back to mock ideas. Count:", mock.length);
      return mock;
    }

    if (!data || data.length === 0) {
      console.log("Supabase returned no data for content_ideas.");
      const mock = getMockIdeas();
      return mock;
    }

    console.log("Fetched ideas from Supabase:", data.length);
    // Attach thumbnails
    const ids = data.map((d: ContentIdea) => d.id);
    const { data: thumbs, error: thumbError } = await supabase
      .from("thumbnails")
      .select("*")
      .in("idea_id", ids);

    if (thumbError) {
      console.warn("Error fetching thumbnails for ideas:", thumbError);
    }

    return data.map((idea: ContentIdea) => ({
      ...idea,
      doc_links: idea.doc_links || [],
      asset_links: idea.asset_links || [],
      thumbnails: (thumbs || []).filter((t: Thumbnail) => t.idea_id === idea.id),
    }));
  } catch (e: any) {
    console.error("Critical exception in getContentIdeas:", e.message || e);
    const mock = getMockIdeas();
    console.log("Emergency fallback to mock ideas. Count:", mock.length);
    return mock;
  }
}

function generateVideoId() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function addContentIdea(idea: Partial<ContentIdea>): Promise<ContentIdea | null> {
  const video_id = generateVideoId();
  const { data, error } = await supabase
    .from("content_ideas")
    .insert({
      title: idea.title || "Untitled",
      description: idea.description || "",
      status: idea.status || "ideation",
      video_url: idea.video_url || "",
      doc_links: idea.doc_links || [],
      asset_links: idea.asset_links || [],
      position: idea.position || 0,
      video_id,
      category: idea.category || null,
      format: idea.format || 'long-form',
      publish_target: idea.publish_target || null,
      title_options: idea.title_options || [],
      hook_draft: idea.hook_draft || "",
      internal_notes: idea.internal_notes || "",
      blocked: idea.blocked || false,
      blocked_reason: idea.blocked_reason || "",
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating idea:", error);
    return null;
  }
  return data;
}

export async function updateIdeaStatus(id: string, status: PipelineStatus, position: number): Promise<boolean> {
  const { error } = await supabase
    .from("content_ideas")
    .update({ status, position, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("Error updating idea status:", error);
    return false;
  }
  return true;
}

export async function updateContentIdea(id: string, updates: Partial<ContentIdea>): Promise<boolean> {
  const { error } = await supabase
    .from("content_ideas")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id);
  
  if (error) {
    console.error("Error updating idea:", error);
    return false;
  }
  return true;
}

export async function deleteContentIdea(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("content_ideas")
    .delete()
    .eq("id", id);
  
  if (error) {
    console.error("Error deleting idea:", error);
    return false;
  }
  return true;
}

// ─── Thumbnails ─────────────────────────────────────────────────────────

export async function getAllThumbnails(): Promise<Thumbnail[]> {
  if (isMockMode) {
    return getMockThumbnails();
  }
  try {
    console.log("Starting getAllThumbnails fetch...");
    const { data, error } = await supabase
      .from("thumbnails")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching thumbnails (Supabase Error):", error.message || error);
      const mock = getMockThumbnails();
      console.log("Falling back to mock thumbnails. Count:", mock.length);
      return mock;
    }

    if (!data || data.length === 0) {
      console.log("Supabase returned no thumbnails.");
      const mock = getMockThumbnails();
      return mock;
    }

    console.log("Fetched thumbnails from Supabase:", data.length);
    return data;
  } catch (e: any) {
    console.error("Critical exception in getAllThumbnails:", e.message || e);
    const mock = getMockThumbnails();
    console.log("Emergency fallback to mock thumbnails. Count:", mock.length);
    return mock;
  }
}

export async function uploadThumbnail(
  file: File,
  ideaId: string | null,
  label: string
): Promise<Thumbnail | null> {
  const ext = file.name.split(".").pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const storagePath = `thumbnails/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("thumbnails")
    .upload(storagePath, file);

  if (uploadError) {
    console.error("Upload error:", uploadError);
    return null;
  }

  const { data: urlData } = supabase.storage
    .from("thumbnails")
    .getPublicUrl(storagePath);

  const { data, error } = await supabase
    .from("thumbnails")
    .insert({
      idea_id: ideaId,
      storage_path: storagePath,
      label: label || file.name,
      is_selected: false,
      categories: [],
      status: 'draft',
    })
    .select()
    .single();

  if (error) {
    console.error("Error saving thumbnail metadata:", error);
    return null;
  }

  return { ...data, public_url: urlData?.publicUrl };
}

// ─── Phase 3: Thumbnail Category System ─────────────────────────────────

/**
 * When a card's category changes, propagate the category to all linked thumbnails.
 * Ensures no duplicates in the categories array.
 */
export async function propagateCategoryToThumbnails(
  cardId: string,
  newCategory: string
): Promise<boolean> {
  if (!newCategory) return false;

  // 1. Get all thumbnails linked to this card (via idea_id or card_thumbnails junction)
  const { data: directThumbs } = await supabase
    .from("thumbnails")
    .select("id, categories")
    .eq("idea_id", cardId);

  const { data: junctionLinks } = await supabase
    .from("card_thumbnails")
    .select("thumbnail_id")
    .eq("card_id", cardId);

  // Collect all thumbnail IDs
  const thumbIds = new Set<string>();
  (directThumbs || []).forEach((t: { id: string }) => thumbIds.add(t.id));
  (junctionLinks || []).forEach((l: { thumbnail_id: string }) => thumbIds.add(l.thumbnail_id));

  if (thumbIds.size === 0) return true; // nothing to propagate to

  // 2. For each thumbnail, add the category if not already present
  for (const thumbId of thumbIds) {
    const { data: thumb } = await supabase
      .from("thumbnails")
      .select("categories")
      .eq("id", thumbId)
      .single();

    if (!thumb) continue;
    const existing = new Set<string>(thumb.categories || []);
    if (!existing.has(newCategory)) {
      existing.add(newCategory);
      await supabase
        .from("thumbnails")
        .update({ categories: Array.from(existing) })
        .eq("id", thumbId);
    }
  }

  return true;
}

/**
 * When a thumbnail is linked to a card, tag it with the card's current category.
 */
export async function onThumbnailLinkedToCard(
  cardId: string,
  thumbnailId: string
): Promise<boolean> {
  // 1. Get card's category
  const { data: card } = await supabase
    .from("content_ideas")
    .select("category")
    .eq("id", cardId)
    .single();

  if (!card?.category) return true; // no category to propagate

  // 2. Get thumbnail's current categories
  const { data: thumb } = await supabase
    .from("thumbnails")
    .select("categories")
    .eq("id", thumbnailId)
    .single();

  if (!thumb) return false;

  const existing = new Set<string>(thumb.categories || []);
  if (!existing.has(card.category)) {
    existing.add(card.category);
    const { error } = await supabase
      .from("thumbnails")
      .update({ categories: Array.from(existing) })
      .eq("id", thumbnailId);

    if (error) {
      console.error("Error propagating category to thumbnail:", error);
      return false;
    }
  }

  // 3. Also ensure the junction record exists
  await supabase
    .from("card_thumbnails")
    .upsert({ card_id: cardId, thumbnail_id: thumbnailId });

  return true;
}

/**
 * Get suggested thumbnails for a card based on its category.
 * Returns thumbnails from the vault that share the same category
 * but are NOT already attached to this card.
 */
export async function getSuggestedThumbnails(
  cardId: string,
  category: string,
  limit: number = 6
): Promise<Thumbnail[]> {
  if (isMockMode) {
    return getMockThumbnails().filter(t => t.categories.includes(category)).slice(0, limit);
  }
  if (!category) return [];

  // Get thumbnails already attached to this card
  const { data: directThumbs } = await supabase
    .from("thumbnails")
    .select("id")
    .eq("idea_id", cardId);

  const { data: junctionLinks } = await supabase
    .from("card_thumbnails")
    .select("thumbnail_id")
    .eq("card_id", cardId);

  const attachedIds = new Set<string>();
  (directThumbs || []).forEach((t: { id: string }) => attachedIds.add(t.id));
  (junctionLinks || []).forEach((l: { thumbnail_id: string }) => attachedIds.add(l.thumbnail_id));

  // Query thumbnails that contain the category and are not attached
  const { data, error } = await supabase
    .from("thumbnails")
    .select("*")
    .contains("categories", [category])
    .order("created_at", { ascending: false })
    .limit(limit + attachedIds.size); // fetch extra in case some are filtered

  if (error || !data) return [];

  return data
    .filter((t: Thumbnail) => !attachedIds.has(t.id))
    .slice(0, limit);
}

/**
 * Update thumbnail categories directly (for manual category tagging in the vault).
 */
export async function updateThumbnailCategories(
  thumbnailId: string,
  categories: string[]
): Promise<boolean> {
  const { error } = await supabase
    .from("thumbnails")
    .update({ categories })
    .eq("id", thumbnailId);

  if (error) {
    console.error("Error updating thumbnail categories:", error);
    return false;
  }
  return true;
}

/**
 * Update thumbnail status (draft → shortlisted → approved → used).
 */
export async function updateThumbnailStatus(
  thumbnailId: string,
  status: Thumbnail['status']
): Promise<boolean> {
  const { error } = await supabase
    .from("thumbnails")
    .update({ status })
    .eq("id", thumbnailId);

  if (error) {
    console.error("Error updating thumbnail status:", error);
    return false;
  }
  return true;
}

/**
 * Get thumbnails filtered by category — for the vault filter page.
 */
export async function getThumbnailsByCategory(category: string): Promise<Thumbnail[]> {
  if (isMockMode) {
    return getMockThumbnails().filter(t => !category || t.categories.includes(category));
  }
  if (!category) return getAllThumbnails();

  const { data, error } = await supabase
    .from("thumbnails")
    .select("*")
    .contains("categories", [category])
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("Error fetching thumbnails by category:", error);
    // Fallback: filter mock data
    return getMockThumbnails().filter(t => t.categories.includes(category));
  }
  if (data.length === 0) {
    return getMockThumbnails().filter(t => t.categories.includes(category));
  }
  return data;
}

// ─── Saved Combos ───────────────────────────────────────────────────────

export async function getSavedCombos(): Promise<SavedCombo[]> {
  if (isMockMode) return [];
  const { data, error } = await supabase
    .from("saved_combos")
    .select("*, thumbnail:thumbnails(*)")
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("Error fetching combos:", error);
    return [];
  }
  return data;
}

export async function saveCombo(combo: Partial<SavedCombo>): Promise<SavedCombo | null> {
  const { data, error } = await supabase
    .from("saved_combos")
    .insert({
      title: combo.title || "Untitled",
      thumbnail_id: combo.thumbnail_id || null,
      notes: combo.notes || "",
      rating: combo.rating || 0,
    })
    .select()
    .single();

  if (error) {
    console.error("Error saving combo:", error);
    return null;
  }
  return data;
}

export async function deleteCombo(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("saved_combos")
    .delete()
    .eq("id", id);
  return !error;
}

// ─── Mock Data (for offline / demo mode) ────────────────────────────────

function getMockIdeas(): ContentIdea[] {
  const allThumbs = getMockThumbnails();
  
  return [
    {
      id: "mock-1",
      title: "How I Made $10K Trading Options in One Week",
      description: "Detailed walkthrough of the strategy, entry/exit points, and risk management.",
      status: "ideation",
      video_url: "",
      doc_links: ["https://docs.google.com/document/d/example"],
      asset_links: [],
      position: 0,
      video_id: "aB3dE1",
      category: "Finance",
      format: "long-form",
      publish_target: null,
      title_options: [],
      hook_draft: "",
      internal_notes: "",
      blocked: false,
      blocked_reason: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      thumbnails: allThumbs.filter(t => t.idea_id === "mock-1"),
    },
    {
      id: "mock-2",
      title: "The TRUTH About Crypto in 2026",
      description: "Market analysis, altcoin picks, and what the data really says.",
      status: "scripting",
      video_url: "",
      doc_links: [],
      asset_links: ["https://drive.google.com/file/example"],
      position: 0,
      video_id: "xY8zW2",
      category: "Crypto",
      format: "long-form",
      publish_target: null,
      title_options: [],
      hook_draft: "",
      internal_notes: "",
      blocked: false,
      blocked_reason: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      thumbnails: allThumbs.filter(t => t.idea_id === "mock-2"),
    },
    {
      id: "mock-3",
      title: "I Tried Day Trading for 30 Days — Here's What Happened",
      description: "30-day challenge vlog with daily P&L breakdowns.",
      status: "filming",
      video_url: "",
      doc_links: [],
      asset_links: [],
      position: 0,
      video_id: "mN5kL9",
      category: "Trading",
      format: "short",
      publish_target: null,
      title_options: [],
      hook_draft: "",
      internal_notes: "",
      blocked: false,
      blocked_reason: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      thumbnails: allThumbs.filter(t => t.idea_id === "mock-3"),
    },
    {
      id: "mock-4",
      title: "My Portfolio Update — May 2026",
      description: "Monthly portfolio review with full transparency on holdings.",
      status: "editing",
      video_url: "",
      doc_links: [],
      asset_links: [],
      position: 1,
      video_id: "pQ4vR7",
      category: "Finance",
      format: "long-form",
      publish_target: null,
      title_options: [],
      hook_draft: "",
      internal_notes: "",
      blocked: false,
      blocked_reason: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      thumbnails: allThumbs.filter(t => t.idea_id === "mock-4"),
    },
    {
      id: "mock-5",
      title: "Best Stocks Under $50 Right Now",
      description: "Fundamental analysis of undervalued picks with high upside.",
      status: "ideation",
      video_url: "",
      doc_links: [],
      asset_links: [],
      position: 1,
      video_id: "hJ2bC4",
      category: "Investing",
      format: "long-form",
      publish_target: null,
      title_options: [],
      hook_draft: "",
      internal_notes: "",
      blocked: false,
      blocked_reason: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      thumbnails: allThumbs.filter(t => t.idea_id === "mock-5"),
    },
    {
      id: "mock-6",
      title: "Why I Quit My 9-5 for YouTube",
      description: "Personal story + revenue numbers + advice for aspiring creators.",
      status: "published",
      video_url: "https://youtube.com/watch?v=example",
      doc_links: [],
      asset_links: [],
      position: 0,
      video_id: "tU7rX1",
      category: "Creator",
      format: "long-form",
      publish_target: null,
      title_options: [],
      hook_draft: "",
      internal_notes: "",
      blocked: false,
      blocked_reason: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      thumbnails: allThumbs.filter(t => t.idea_id === "mock-6"),
    },
  ];
}

function getMockThumbnails(): Thumbnail[] {
  return [
    {
      id: "thumb-1",
      idea_id: "mock-1",
      storage_path: "",
      public_url: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=640&h=360&fit=crop",
      label: "Options Trading V1",
      is_selected: true,
      categories: ["Finance", "Trading"],
      status: "approved",
      created_at: new Date().toISOString(),
    },
    {
      id: "thumb-2",
      idea_id: "mock-1",
      storage_path: "",
      public_url: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=640&h=360&fit=crop",
      label: "Options Trading V2",
      is_selected: false,
      categories: ["Finance", "Trading"],
      status: "draft",
      created_at: new Date().toISOString(),
    },
    {
      id: "thumb-3",
      idea_id: "mock-2",
      storage_path: "",
      public_url: "https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=640&h=360&fit=crop",
      label: "Crypto Analysis",
      is_selected: true,
      categories: ["Crypto"],
      status: "shortlisted",
      created_at: new Date().toISOString(),
    },
    {
      id: "thumb-4",
      idea_id: "mock-3",
      storage_path: "",
      public_url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=640&h=360&fit=crop",
      label: "Day Trading Challenge",
      is_selected: false,
      categories: ["Trading", "Lifestyle"],
      status: "draft",
      created_at: new Date().toISOString(),
    },
    {
      id: "thumb-5",
      idea_id: "mock-4",
      storage_path: "",
      public_url: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=640&h=360&fit=crop",
      label: "Portfolio Review",
      is_selected: true,
      categories: ["Finance", "Investing"],
      status: "used",
      created_at: new Date().toISOString(),
    },
    {
      id: "thumb-6",
      idea_id: null,
      storage_path: "",
      public_url: "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?w=640&h=360&fit=crop",
      label: "Generic Finance BG",
      is_selected: false,
      categories: ["Finance", "Business"],
      status: "draft",
      created_at: new Date().toISOString(),
    },
    {
      id: "thumb-7",
      idea_id: null,
      storage_path: "",
      public_url: "https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=640&h=360&fit=crop",
      label: "Bull Market Energy",
      is_selected: false,
      categories: ["Finance", "Crypto", "Trading"],
      status: "shortlisted",
      created_at: new Date().toISOString(),
    },
    {
      id: "thumb-8",
      idea_id: "mock-6",
      storage_path: "",
      public_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=640&h=360&fit=crop",
      label: "Quit 9-5 Thumbnail",
      is_selected: true,
      categories: ["Creator", "Business"],
      status: "approved",
      created_at: new Date().toISOString(),
    },
  ];
}
