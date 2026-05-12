"use client";

import { useState } from "react";
import type { PipelineStatus } from "@/lib/types";
import { X, Plus, Trash2, Link as LinkIcon, FileText } from "lucide-react";

interface AddIdeaModalProps {
  isOpen: boolean;
  defaultStatus: PipelineStatus;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    status: PipelineStatus;
    video_url: string;
    doc_links: string[];
    asset_links: string[];
  }) => void;
}

export function AddIdeaModal({ isOpen, defaultStatus, onClose, onSubmit }: AddIdeaModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [docLink, setDocLink] = useState("");
  const [docLinks, setDocLinks] = useState<string[]>([]);
  const [assetLink, setAssetLink] = useState("");
  const [assetLinks, setAssetLinks] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      status: defaultStatus,
      video_url: videoUrl.trim(),
      doc_links: docLinks,
      asset_links: assetLinks,
    });
    // Reset
    setTitle("");
    setDescription("");
    setVideoUrl("");
    setDocLinks([]);
    setAssetLinks([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/10 dark:bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)] bg-[var(--background)]/30">
          <div>
            <h2 className="text-[15px] font-medium text-[var(--on-surface)]">New Content Idea</h2>
            <p className="text-[11px] text-[var(--on-surface-variant)] opacity-50 mt-0.5 uppercase tracking-wider">Pipeline Entry</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-[var(--border)] rounded text-[var(--on-surface-variant)] transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          
          {/* Title */}
          <div className="space-y-1">
            <label className="field-label">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-[20px] font-medium ghost-input py-1 border-b border-[var(--border)] focus:border-[var(--on-surface-variant)]"
              placeholder="How I saved $40k..."
              autoFocus
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="field-label">Brief Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="text-[13px] ghost-input py-1 leading-relaxed border-b border-[var(--border)] focus:border-[var(--on-surface-variant)] resize-none"
              placeholder="What is the video about?"
            />
          </div>

          {/* Video URL */}
          <div className="space-y-1">
            <label className="field-label">Target URL (if exists)</label>
            <div className="flex items-center gap-2">
              <LinkIcon size={12} className="opacity-30" />
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="text-[13px] ghost-input py-1 border-b border-[var(--border)] focus:border-[var(--on-surface-variant)]"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t border-[var(--border)]">
            <button
              type="submit"
              className="flex-1 btn-primary py-2.5"
            >
              Add to Pipeline
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
