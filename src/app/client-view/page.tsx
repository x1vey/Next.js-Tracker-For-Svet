"use client";

import { useEffect, useState, useCallback } from "react";
import type { ContentIdea } from "@/lib/types";
import { PIPELINE_COLUMNS } from "@/lib/types";
import { getContentIdeas } from "@/lib/contentEngine";
import { Sparkles, Calendar, Lock } from "lucide-react";

export default function ClientViewPage() {
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIdeas = useCallback(async () => {
    setLoading(true);
    const data = await getContentIdeas();
    // Exclude internal notes from client view just to be safe
    const sanitized = data.map(idea => ({ ...idea, internal_notes: "" }));
    setIdeas(sanitized);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchIdeas();
  }, [fetchIdeas]);

  const totalIdeas = ideas.length;
  const published = ideas.filter(i => i.status === "published").length;
  const inProgress = totalIdeas - published;

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-surface-container border border-outline-variant/40 rounded-3xl p-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="text-primary" size={24} />
              <h1 className="text-3xl font-black text-on-surface tracking-tight">Content Portal</h1>
            </div>
            <p className="text-on-surface-variant text-sm font-medium">Real-time status of your video pipeline.</p>
          </div>
          
          <div className="flex gap-4">
            <div className="bg-surface-container-high rounded-2xl px-5 py-3 text-center min-w-[100px]">
              <p className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant mb-1">In Progress</p>
              <p className="text-2xl font-black text-tertiary">{inProgress}</p>
            </div>
            <div className="bg-surface-container-high rounded-2xl px-5 py-3 text-center min-w-[100px]">
              <p className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant mb-1">Published</p>
              <p className="text-2xl font-black text-secondary">{published}</p>
            </div>
          </div>
        </div>

        {/* Board */}
        {loading ? (
          <div className="flex justify-center py-32">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex gap-6 overflow-x-auto pb-6">
            {PIPELINE_COLUMNS.map((col) => {
              const columnIdeas = ideas.filter((i) => i.status === col.key);

              return (
                <div key={col.key} className="flex-1 min-w-[280px] max-w-[340px] flex flex-col">
                  {/* Column Header */}
                  <div className="flex items-center gap-2.5 mb-4 px-1">
                    <span className="text-lg">{col.icon}</span>
                    <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider">{col.label}</h3>
                    <span
                      className="text-[10px] font-black px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: col.color + "20", color: col.color }}
                    >
                      {columnIdeas.length}
                    </span>
                  </div>

                  {/* Column Track */}
                  <div className="flex-1 space-y-3">
                    {columnIdeas.map((idea) => {
                      const selectedThumb = idea.thumbnails?.find((t) => t.is_selected) || idea.thumbnails?.[0];
                      const thumbUrl = selectedThumb?.public_url || selectedThumb?.storage_path;
                      
                      return (
                        <div key={idea.id} className="bg-surface-container border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm" style={{ borderLeft: `4px solid ${col.color}` }}>
                          {thumbUrl && (
                            <img src={thumbUrl} alt={idea.title} className="w-full h-28 object-cover" />
                          )}
                          <div className="p-4">
                            <h4 className="text-sm font-bold text-on-surface leading-snug mb-2">{idea.title}</h4>
                            {idea.description && (
                              <p className="text-[11px] text-on-surface-variant line-clamp-2 mb-3">{idea.description}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                              {idea.category && (
                                <span className="text-[9px] font-bold px-2 py-1 rounded-full bg-purple-500/10 text-purple-400">
                                  {idea.category}
                                </span>
                              )}
                              {idea.blocked && (
                                <span className="text-[9px] font-bold px-2 py-1 rounded-full bg-amber-500/15 text-amber-400 flex items-center gap-1">
                                  <Lock size={9} /> Blocked
                                </span>
                              )}
                              {idea.publish_target && (
                                <span className="text-[9px] font-bold px-2 py-1 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center gap-1 ml-auto">
                                  <Calendar size={9} /> {new Date(idea.publish_target).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
