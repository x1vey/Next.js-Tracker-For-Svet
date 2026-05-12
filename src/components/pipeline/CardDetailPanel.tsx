"use client";

import { useState, useEffect, useCallback } from "react";
import type { ContentIdea, Thumbnail, PipelineStatus } from "@/lib/types";
import { PIPELINE_COLUMNS } from "@/lib/types";
import {
  updateContentIdea,
  propagateCategoryToThumbnails,
  getSuggestedThumbnails,
  onThumbnailLinkedToCard,
  updateThumbnailStatus,
} from "@/lib/contentEngine";
import {
  X, Save, Image as ImageIcon, Tag, AlertTriangle,
  Plus, Star, Check, ChevronDown, Calendar, FileText,
  Sparkles, Eye, EyeOff, Lock, Copy, ExternalLink, Trash2
} from "lucide-react";

interface CardDetailPanelProps {
  idea: ContentIdea;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: ContentIdea) => void;
}

const FORMAT_OPTIONS = [
  { value: "long-form", label: "Long-form" },
  { value: "short", label: "Short" },
  { value: "podcast-clip", label: "Podcast Clip" },
  { value: "live", label: "Live" },
];

const CATEGORY_PRESETS = [
  "Finance", "Crypto", "Trading", "Investing", "Creator",
  "Tech", "Lifestyle", "Education", "Entertainment", "Business",
];

export function CardDetailPanel({ idea, isOpen, onClose, onSave }: CardDetailPanelProps) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Editable fields
  const [title, setTitle] = useState(idea.title);
  const [description, setDescription] = useState(idea.description);
  const [category, setCategory] = useState(idea.category || "");
  const [format, setFormat] = useState(idea.format || "long-form");
  const [publishTarget, setPublishTarget] = useState(idea.publish_target || "");
  const [hookDraft, setHookDraft] = useState(idea.hook_draft || "");
  const [internalNotes, setInternalNotes] = useState(idea.internal_notes || "");
  const [blocked, setBlocked] = useState(idea.blocked || false);
  const [blockedReason, setBlockedReason] = useState(idea.blocked_reason || "");
  const [titleOptions, setTitleOptions] = useState<string[]>(idea.title_options || []);
  const [newTitleOption, setNewTitleOption] = useState("");

  // Thumbnail state
  const [suggestedThumbs, setSuggestedThumbs] = useState<Thumbnail[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  useEffect(() => {
    setTitle(idea.title);
    setDescription(idea.description);
    setCategory(idea.category || "");
    setFormat(idea.format || "long-form");
    setPublishTarget(idea.publish_target || "");
    setHookDraft(idea.hook_draft || "");
    setInternalNotes(idea.internal_notes || "");
    setBlocked(idea.blocked || false);
    setBlockedReason(idea.blocked_reason || "");
    setTitleOptions(idea.title_options || []);
    setSaved(false);
    
    if (idea.category) {
      fetchSuggestions(idea.category);
    }
  }, [idea]);

  const fetchSuggestions = async (cat: string) => {
    setLoadingSuggestions(true);
    const suggestions = await getSuggestedThumbnails(idea.id, cat, 6);
    setSuggestedThumbs(suggestions);
    setLoadingSuggestions(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const updates: Partial<ContentIdea> = {
      title,
      description,
      category: category || undefined,
      format,
      publish_target: publishTarget || null,
      hook_draft: hookDraft,
      internal_notes: internalNotes,
      blocked,
      blocked_reason: blockedReason,
      title_options: titleOptions,
    };

    await updateContentIdea(idea.id, updates);
    if (category && category !== idea.category) {
      await propagateCategoryToThumbnails(idea.id, category);
    }

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSave({ ...idea, ...updates } as ContentIdea);
  };

  const handleAddToCard = async (thumbId: string) => {
    await onThumbnailLinkedToCard(idea.id, thumbId);
    setSuggestedThumbs(prev => prev.filter(t => t.id !== thumbId));
    // Trigger a refresh of the card in parent
    onSave({ ...idea, thumbnails: [...(idea.thumbnails || []), suggestedThumbs.find(t => t.id === thumbId)!] } as ContentIdea);
  };

  if (!isOpen) return null;

  const attachedThumbs = idea.thumbnails || [];
  const col = PIPELINE_COLUMNS.find(c => c.key === idea.status);

  return (
    <div className="fixed inset-0 z-[100] flex justify-end overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/5 dark:bg-black/20 backdrop-blur-[2px] transition-opacity" 
        onClick={onClose} 
      />

      {/* Side Drawer */}
      <div className="relative w-[480px] h-full bg-[var(--surface)] border-l border-[var(--border)] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Top Header Actions */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)] bg-[var(--background)]/30">
          <div className="flex items-center gap-2">
            <button 
              onClick={onClose}
              className="p-1 hover:bg-[var(--border)] rounded text-[var(--on-surface-variant)] transition-colors"
            >
              <X size={16} />
            </button>
            <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--on-surface-variant)] opacity-40">Card Detail</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className={`flex items-center gap-2 px-3 py-1 rounded text-[12px] font-medium transition-all ${
                saved ? "text-green-500" : "text-[var(--accent)] hover:bg-[var(--accent)]/5"
              }`}
            >
              {saved ? <Check size={14} /> : <Save size={14} />}
              {saving ? "Saving..." : saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        {/* Scrollable Content (Notion Style) */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-10 pt-16">
          
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            {/* Category */}
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="appearance-none status-pill bg-purple-500/10 text-purple-600 dark:text-purple-400 cursor-pointer pr-6 hover:bg-purple-500/20"
              >
                <option value="">No Category</option>
                {CATEGORY_PRESETS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-40" />
            </div>

            {/* Format */}
            <div className="relative">
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="appearance-none status-pill bg-[var(--border)]/50 text-[var(--on-surface-variant)] cursor-pointer pr-6 hover:bg-[var(--border)]"
              >
                {FORMAT_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
              <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-40" />
            </div>

            {/* Stage */}
            <div className="relative">
              <div 
                className="status-pill border-[var(--border)] text-[var(--on-surface)] cursor-pointer pr-6 hover:border-[var(--on-surface-variant)]"
                style={{ borderLeft: `3px solid ${col?.color}` }}
              >
                {col?.label}
              </div>
              <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-40" />
            </div>
          </div>

          {/* Title */}
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled Idea"
            rows={1}
            className="text-[28px] font-bold text-[var(--on-surface)] leading-tight mb-2 ghost-input resize-none h-auto overflow-hidden"
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = "auto";
              target.style.height = target.scrollHeight + "px";
            }}
          />

          {/* Publish Target */}
          <div className="flex items-center gap-3 mb-12">
            <span className="text-[12px] text-[var(--on-surface-variant)] opacity-50">Publish Target</span>
            <input
              type="date"
              value={publishTarget}
              onChange={(e) => setPublishTarget(e.target.value)}
              className="text-[12px] text-[var(--on-surface-variant)] ghost-input w-auto hover:text-[var(--on-surface)]"
            />
          </div>

          <div className="space-y-12">
            {/* Title Options */}
            <section>
              <h3 className="section-header">Title Options</h3>
              <div className="space-y-2">
                {titleOptions.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2 group">
                    <span className="text-[var(--on-surface-variant)] opacity-30 text-[14px]">·</span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...titleOptions];
                        newOpts[i] = e.target.value;
                        setTitleOptions(newOpts);
                      }}
                      className="text-[14px] ghost-input py-1"
                    />
                    <button 
                      onClick={() => setTitleOptions(titleOptions.filter((_, idx) => idx !== i))}
                      className="opacity-0 group-hover:opacity-40 hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-2">
                  <span className="text-[var(--on-surface-variant)] opacity-30 text-[14px]">+</span>
                  <input
                    type="text"
                    value={newTitleOption}
                    onChange={(e) => setNewTitleOption(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newTitleOption) {
                        setTitleOptions([...titleOptions, newTitleOption]);
                        setNewTitleOption("");
                      }
                    }}
                    placeholder="Add more..."
                    className="text-[14px] ghost-input py-1 opacity-40 hover:opacity-100 focus:opacity-100"
                  />
                </div>
              </div>
            </section>

            {/* Hook */}
            <section>
              <h3 className="section-header">Hook / Opening Line</h3>
              <textarea
                value={hookDraft}
                onChange={(e) => setHookDraft(e.target.value)}
                placeholder="Empty"
                rows={2}
                className="text-[14px] ghost-input leading-relaxed"
              />
            </section>

            {/* Notes */}
            <section>
              <h3 className="section-header">Internal Notes</h3>
              <div className="bg-black/[0.02] dark:bg-white/[0.02] p-4 rounded-lg -mx-4">
                <textarea
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Private notes..."
                  rows={3}
                  className="text-[14px] ghost-input leading-relaxed"
                />
              </div>
            </section>

            {/* Thumbnails */}
            <section>
              <h3 className="section-header">Thumbnails</h3>
              {attachedThumbs.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {attachedThumbs.map(thumb => (
                    <div key={thumb.id} className="relative group rounded overflow-hidden border border-[var(--border)]">
                      <img src={thumb.public_url || thumb.storage_path} className="aspect-video object-cover" />
                      <div className="absolute top-1 right-1">
                        <div className={`w-2 h-2 rounded-full border border-white/50 ${thumb.status === 'approved' ? 'bg-green-500' : 'bg-gray-400'}`} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Suggestions */}
              {category && suggestedThumbs.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-[11px] font-medium text-[var(--on-surface-variant)] opacity-40 mb-3">── Suggested from vault ({category})</h4>
                  <div className="grid grid-cols-3 gap-3">
                    {suggestedThumbs.map(thumb => (
                      <div key={thumb.id} className="relative group rounded overflow-hidden border border-[var(--border)] opacity-40 hover:opacity-100 transition-all cursor-pointer" onClick={() => handleAddToCard(thumb.id)}>
                        <img src={thumb.public_url || thumb.storage_path} className="aspect-video object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                          <Plus size={20} className="text-white" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Repurpose */}
            <section>
              <h3 className="section-header">Repurpose</h3>
              <div className="space-y-4">
                {[
                  { icon: "○", label: "Podcast", status: "pending", notes: "Select timestamps" },
                  { icon: "✓", label: "Short / Reel", status: "done", notes: "02:14 – 03:55" },
                  { icon: "○", label: "LinkedIn", status: "pending", notes: "" },
                  { icon: "○", label: "Newsletter", status: "pending", notes: "" },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <span className={`text-[16px] ${item.status === 'done' ? "text-green-500" : "text-[var(--on-surface-variant)] opacity-30"}`}>{item.icon}</span>
                      <span className="text-[14px] font-medium text-[var(--on-surface)]">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-[12px] text-[var(--on-surface-variant)] opacity-40 ghost-input px-2">{item.notes || "pending"}</span>
                      <span className={`text-[11px] font-medium uppercase tracking-wider ${item.status === 'done' ? "text-green-500/60" : "text-[var(--on-surface-variant)] opacity-30"}`}>{item.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Vault Links */}
            <section>
              <h3 className="section-header">Vault Links</h3>
              <div className="flex flex-wrap gap-2">
                {["Brief", "Script", "Edit doc"].map(link => (
                  <button key={link} className="flex items-center gap-2 px-3 py-1.5 border border-[var(--border)] rounded hover:bg-[var(--border)]/50 transition-colors">
                    <span className="text-[13px] text-[var(--on-surface)]">{link}</span>
                    <ExternalLink size={12} className="opacity-30" />
                  </button>
                ))}
                <button className="flex items-center gap-2 px-3 py-1.5 border border-dashed border-[var(--border)] rounded hover:border-[var(--on-surface-variant)] transition-colors opacity-40">
                  <Plus size={14} />
                  <span className="text-[13px]">Add link</span>
                </button>
              </div>
            </section>

            {/* Footer Meta */}
            <div className="pt-12 border-t border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium uppercase tracking-widest text-[var(--on-surface-variant)] opacity-40">Video ID</span>
                <code className="text-[12px] font-mono text-[var(--on-surface-variant)]">{idea.video_id || "—"}</code>
                <button className="text-[var(--on-surface-variant)] opacity-20 hover:opacity-100 transition-opacity">
                  <Copy size={12} />
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
