"use client";

import { PIPELINE_COLUMNS, type ContentIdea, type PipelineStatus } from "@/lib/types";
import { PipelineCard } from "./PipelineCard";
import { Plus, MoreHorizontal } from "lucide-react";
import { updateContentIdea } from "@/lib/contentEngine";

interface KanbanBoardProps {
  ideas: ContentIdea[];
  onEditCard: (idea: ContentIdea) => void;
  onAddCard: (status: PipelineStatus) => void;
  onRefresh: () => void;
}

export function KanbanBoard({ ideas, onEditCard, onAddCard, onRefresh }: KanbanBoardProps) {
  const handleDrop = async (e: React.DragEvent, status: PipelineStatus) => {
    const ideaId = e.dataTransfer.getData("ideaId");
    if (ideaId) {
      await updateContentIdea(ideaId, { status });
      onRefresh();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-8 -mx-2 px-2 custom-scrollbar items-start">
      {PIPELINE_COLUMNS.map((column) => {
        const columnIdeas = ideas.filter((i) => i.status === column.key);

        return (
          <div
            key={column.key}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.key as PipelineStatus)}
            className="w-[240px] flex-shrink-0 flex flex-col"
          >
            {/* Column Header */}
            <div className="flex justify-between items-center mb-4 px-1">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-[var(--on-surface-variant)] opacity-60">
                {column.label}
              </h2>
              <span className="text-[12px] text-[var(--on-surface-variant)] opacity-40 font-medium">
                {columnIdeas.length}
              </span>
            </div>

            {/* Cards Area */}
            <div className="flex flex-col gap-3 min-h-[500px]">
              {columnIdeas.map((idea) => (
                <PipelineCard
                  key={idea.id}
                  idea={idea}
                  accentColor={column.color}
                  onEdit={() => onEditCard(idea)}
                  onDelete={() => {}} // Handle deletion in card menu
                />
              ))}

              {/* Add Card Placeholder */}
              <button
                onClick={() => onAddCard(column.key as PipelineStatus)}
                className="w-full py-4 border border-dashed border-[var(--border)] rounded-md flex items-center justify-center text-[var(--on-surface-variant)] opacity-30 hover:opacity-100 hover:border-[var(--on-surface-variant)] hover:bg-[var(--surface-container-low)] transition-all"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
