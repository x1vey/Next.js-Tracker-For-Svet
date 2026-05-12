"use client";

import { useEffect, useState, useCallback } from "react";
import { VideoTable } from "@/components/VideoTable";
import { getDashboardData } from "@/lib/data";
import { RefreshCw, Search, Download } from "lucide-react";

export default function ReportsPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    const dashboardData = await getDashboardData();
    setData(dashboardData);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-[15px] font-medium text-[var(--on-surface)]">Reports</h1>
          <p className="text-[12px] text-[var(--on-surface-variant)] opacity-50 mt-1">
            Performance breakdown across all linked sources.
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--on-surface-variant)] opacity-40" />
            <input
              type="text"
              placeholder="Filter videos..."
              className="pl-9 pr-4 py-1.5 bg-black/[0.03] dark:bg-white/[0.03] rounded-md text-[13px] w-[200px] border-none focus:ring-1 focus:ring-[var(--border)]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={fetchDashboardData}
              className="p-1.5 text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] transition-colors"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </button>
            <button className="p-1.5 text-[var(--on-surface-variant)] hover:text-[var(--on-surface)] transition-colors">
              <Download size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Table Content */}
      <div className="border-t border-[var(--border)] pt-4">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-4 h-4 border border-[var(--on-surface-variant)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <VideoTable data={data} />
        )}
      </div>

    </div>
  );
}
