"use client";

import type { ContentIdea } from "@/lib/types";
import { GripVertical, MoreHorizontal, MessageSquare } from "lucide-react";
import { useState } from "react";

interface PipelineCardProps {
  idea: ContentIdea;
  accentColor: string;
  onEdit: () => void;
  onDelete: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Finance: "#3b82f6",
  Education: "#10b981",
  Tech: "#8b5cf6",
  Community: "#6366f1",
  Vlog: "#ec4899",
  Promo: "#ef4444",
};

export function PipelineCard({ idea, onEdit }: PipelineCardProps) {
  const catColor = idea.category ? CATEGORY_COLORS[idea.category] || "#94a3b8" : "#94a3b8";

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("ideaId", idea.id);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={onEdit}
      className="group relative bg-[var(--surface)] border border-[var(--border)] rounded-md p-3 flex flex-col gap-3 hover:bg-[var(--surface-container-lowest)] hover:border-[var(--on-surface-variant)] transition-all duration-150 cursor-pointer active:cursor-grabbing"
    >
      <div className="flex justify-between items-start">
        <div className="flex gap-1.5 flex-wrap">
          {idea.category && (
            <span className="inline-flex items-center gap-1.5 border border-[var(--border)] bg-[var(--surface-bright)] px-2 py-0.5 rounded-full text-[10px] font-medium text-[var(--on-surface-variant)]">
              <span 
                className="w-1.5 h-1.5 rounded-full" 
                style={{ backgroundColor: catColor }}
              />
              {idea.category}
            </span>
          )}
          {idea.format && (
            <span className="inline-flex items-center border border-[var(--border)] bg-[var(--surface-bright)] px-2 py-0.5 rounded-full text-[10px] font-medium text-[var(--on-surface-variant)] uppercase tracking-wider">
              {idea.format.replace("-", " ")}
            </span>
          )}
        </div>
        <div className="text-[var(--on-surface-variant)] opacity-0 group-hover:opacity-30 transition-opacity">
          <GripVertical size={14} />
        </div>
      </div>

      <div>
        <h3 className="text-[14px] font-medium text-[var(--on-surface)] leading-tight mb-1 group-hover:text-[var(--primary)] transition-colors">
          {idea.title}
        </h3>
        {idea.publish_target && (
          <div className="text-[11px] text-[var(--on-surface-variant)] opacity-60">
            Target: {new Date(idea.publish_target).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </div>
        )}
      </div>

      <div className="flex justify-between items-end mt-1">
        <div className="flex -space-x-1.5">
          <img 
            alt="Avatar" 
            className="w-5 h-5 rounded-full border border-[var(--surface)] object-cover shadow-sm" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1pmE-sQVdd2NHFSS7AzRWwGpnJbbH5gMZb0CKJKeVPJgvmu5N73rtYwz8UhmsoCIs8P33bP5lAuXKFNINlz4KX9jjy0ccsTNokPfNSWhhmXmHPwLiJXsLjbutdyPxNuNI5vnWKBtf1kHft2stBqAI5imQWyNhC1dUaxckTauz-V_EH9YAh3AgelW0KLuaDlUQSqMX8qqlu7LfpZIax1Z_SSfdA0ISu6tTtjitPFp2Z3MMygnEJLHsALy4UyTTHWDwk8edMS25Kw" 
          />
        </div>
        <div className="flex gap-1">
          {/* Status dots or repurpose indicators */}
          {[1, 2, 3].map((_, i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-[var(--outline-variant)]" />
          ))}
        </div>
      </div>
    </div>
  );
}
