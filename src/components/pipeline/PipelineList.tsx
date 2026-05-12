"use client";

import type { ContentIdea } from "@/lib/types";
import { PIPELINE_COLUMNS } from "@/lib/types";
import { Calendar, Image as ImageIcon } from "lucide-react";

interface PipelineListProps {
  ideas: ContentIdea[];
  onEditCard: (idea: ContentIdea) => void;
}

export function PipelineList({ ideas, onEditCard }: PipelineListProps) {
  return (
    <div className="w-full border-t border-[var(--border)] mt-4">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th className="py-3 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--on-surface-variant)] opacity-50">Title</th>
            <th className="py-3 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--on-surface-variant)] opacity-50">Category</th>
            <th className="py-3 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--on-surface-variant)] opacity-50">Format</th>
            <th className="py-3 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--on-surface-variant)] opacity-50">Stage</th>
            <th className="py-3 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--on-surface-variant)] opacity-50 text-right">Publish</th>
          </tr>
        </thead>
        <tbody>
          {ideas.map((idea, index) => {
            const column = PIPELINE_COLUMNS.find(c => c.key === idea.status);
            return (
              <tr 
                key={idea.id}
                onClick={() => onEditCard(idea)}
                className={`group cursor-pointer border-b border-[var(--border)] transition-colors ${index % 2 === 0 ? "" : "bg-black/[0.02] dark:bg-white/[0.02]"} hover:bg-[var(--border)]/30`}
              >
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] text-[var(--on-surface)] group-hover:text-[var(--accent)] transition-colors">{idea.title}</span>
                    {idea.thumbnails && idea.thumbnails.length > 0 && (
                      <span className="text-[10px] text-[var(--on-surface-variant)] opacity-40 flex items-center gap-1">
                        <ImageIcon size={10} /> {idea.thumbnails.length}
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-2">
                  {idea.category && (
                    <span className="text-[11px] text-[var(--on-surface-variant)]">{idea.category}</span>
                  )}
                </td>
                <td className="py-3 px-2">
                  {idea.format && (
                    <span className="text-[11px] text-[var(--on-surface-variant)] opacity-60 capitalize">{idea.format.replace('-', ' ')}</span>
                  )}
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: column?.color }}
                    />
                    <span className="text-[12px] font-medium text-[var(--on-surface)]">{column?.label}</span>
                  </div>
                </td>
                <td className="py-3 px-2 text-right">
                  {idea.publish_target ? (
                    <span className="text-[12px] text-[var(--on-surface-variant)]">
                      {new Date(idea.publish_target).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  ) : (
                    <span className="text-[12px] text-[var(--on-surface-variant)] opacity-30">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      
      {ideas.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-[13px] text-[var(--on-surface-variant)]">No ideas in the pipeline yet. <span className="text-[var(--accent)] cursor-pointer">Create one ↗</span></p>
        </div>
      )}
    </div>
  );
}
