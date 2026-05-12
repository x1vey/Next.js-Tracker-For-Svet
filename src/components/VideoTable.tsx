"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, ExternalLink, BarChart2 } from "lucide-react";

import { DashboardStats } from "@/lib/data";

export function VideoTable({ data }: { data: DashboardStats[] }) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (vid: string) => {
    const newRows = new Set(expandedRows);
    if (newRows.has(vid)) newRows.delete(vid);
    else newRows.add(vid);
    setExpandedRows(newRows);
  };

  return (
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="border-b border-[var(--border)]">
          <th className="py-3 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--on-surface-variant)] opacity-50">Video</th>
          <th className="py-3 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--on-surface-variant)] opacity-50 text-right">Total Clicks</th>
          <th className="py-3 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--on-surface-variant)] opacity-50 text-right w-[100px]">Sources</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item) => (
          <React.Fragment key={item.videoSlug}>
            <tr 
              onClick={() => toggleRow(item.videoSlug)}
              className={`group cursor-pointer border-b border-[var(--border)] transition-colors hover:bg-[var(--border)]/30 ${expandedRows.has(item.videoSlug) ? "bg-[var(--border)]/30" : ""}`}
            >
              <td className="py-4 px-2">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col">
                    <span className="text-[14px] font-medium text-[var(--on-surface)] group-hover:text-[var(--accent)] transition-colors">
                      {item.videoTitle || "Untitled Video"}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--on-surface-variant)] opacity-40 uppercase mt-0.5">{item.videoSlug}</span>
                  </div>
                </div>
              </td>
              <td className="py-4 px-2 text-right">
                <span className="text-[14px] font-medium text-[var(--on-surface)]">{item.totalClicks.toLocaleString()}</span>
              </td>
              <td className="py-4 px-2 text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className="text-[12px] text-[var(--on-surface-variant)] opacity-60">{item.sources.length}</span>
                  {expandedRows.has(item.videoSlug) ? <ChevronDown size={14} className="opacity-30" /> : <ChevronRight size={14} className="opacity-30" />}
                </div>
              </td>
            </tr>

            {/* Source Breakdown Expansion */}
            {expandedRows.has(item.videoSlug) && (
              <tr>
                <td colSpan={3} className="px-8 pb-4 pt-2 border-b border-[var(--border)] bg-[var(--border)]/10 animate-in slide-in-from-top-1 duration-200">
                  <div className="space-y-1">
                    <div className="grid grid-cols-3 py-2 border-b border-[var(--border)] opacity-30">
                      <span className="text-[10px] font-bold uppercase tracking-widest">Source</span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-right">Clicks</span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-right">Last Click</span>
                    </div>
                    {item.sources.map((s, idx) => (
                      <div key={idx} className="grid grid-cols-3 py-2 border-b border-[var(--border)]/50 last:border-0 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] px-1 -mx-1 rounded">
                        <span className="text-[12px] text-[var(--on-surface)]">{s.source}</span>
                        <span className="text-[12px] font-medium text-[var(--on-surface)] text-right">{s.clicks}</span>
                        <span className="text-[11px] text-[var(--on-surface-variant)] opacity-60 text-right">
                          {new Date(s.last_click).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))}
                  </div>
                </td>
              </tr>
            )}
          </React.Fragment>
        ))}
      </tbody>
    </table>
  );
}
