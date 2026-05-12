"use client";

import { useEffect, useState } from "react";
import { getDashboardData, DashboardStats } from "@/lib/data";
import { VideoTable } from "@/components/VideoTable";
import { MousePointerClick, Users, Clock, ShoppingCart } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState<DashboardStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const stats = await getDashboardData();
      setData(stats);
      setLoading(false);
    };
    fetchData();
  }, []);

  const totalClicks = data.reduce((acc, curr) => acc + curr.totalClicks, 0);
  const totalUnique = data.reduce((acc, curr) => acc + curr.uniqueSessions, 0);

  const metrics = [
    { label: "Total Clicks", value: (totalClicks / 1000).toFixed(1) + "K", icon: MousePointerClick },
    { label: "Unique Visitors", value: (totalUnique / 1000).toFixed(1) + "K", icon: Users },
    { label: "Avg. Duration", value: "03:42", icon: Clock },
    { label: "Conversion Rate", value: "4.8%", icon: ShoppingCart },
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      
      {/* Welcome Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-[15px] font-medium text-[var(--on-surface)]">Overview</h1>
        <p className="text-[12px] text-[var(--on-surface-variant)] opacity-50">Snapshot of the last 30 days performance.</p>
      </div>

      {/* Minimal Metrics Grid */}
      <div className="grid grid-cols-4 gap-4 border-y border-[var(--border)] py-8">
        {metrics.map((metric, i) => (
          <div key={i} className="space-y-2">
            <span className="text-[11px] font-medium uppercase tracking-widest text-[var(--on-surface-variant)] opacity-40 block">{metric.label}</span>
            <div className="flex items-baseline gap-2">
              <span className="text-[24px] font-medium text-[var(--on-surface)]">{metric.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Content Section */}
      <div className="space-y-6">
        <h3 className="section-header">Top Content</h3>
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

    </div>
  );
}
