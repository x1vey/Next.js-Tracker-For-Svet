import { supabase, isMockMode } from "./supabase";
import { mockVideoData } from "./mockData";

export interface DashboardStats {
  videoTitle: string;
  videoSlug: string;
  source: string;
  type: string;
  totalClicks: number;
  uniqueSessions: number;
  peakDate: string;
  peakClicks: number;
  dailyTrends: { date: string; clicks: number }[];
  sourceBreakdown?: Record<string, number>;
  sources: { source: string; clicks: number; last_click: string }[];
}

export async function getDashboardData() {
  if (isMockMode) {
    return mockVideoData.map(v => ({
      videoTitle: v.videoTitle,
      videoSlug: v.videoSlug,
      source: v.source,
      type: "long-form", // Default for mock
      totalClicks: v.totalClicks,
      uniqueSessions: v.uniqueSessions,
      peakDate: v.peakDate,
      peakClicks: v.peakDateClicks,
      dailyTrends: v.dailyClicks.map(d => ({ date: d.date, clicks: d.clicks })),
      sources: [{ source: v.source, clicks: v.totalClicks, last_click: new Date().toISOString() }]
    }));
  }

  const { data: ideas } = await supabase.from("content_ideas").select("*");
  if (!ideas) return [];

  const { data: clicks } = await supabase
    .from("clicks")
    .select("*")
    .order("recorded_at", { ascending: false });

  if (!clicks) return [];

  const dashboardData: DashboardStats[] = ideas.filter(idea => idea.video_id).map((idea) => {
    const videoClicks = clicks.filter(c => c.vid === idea.video_id);
    
    const unique = videoClicks.length; // Actually with session deduplication, every click record is unique!
    
    // Group by source
    const sourceMap: Record<string, number> = {};
    videoClicks.forEach(c => {
      const src = c.src || "direct";
      sourceMap[src] = (sourceMap[src] || 0) + 1;
    });

    const dailyMap: Record<string, number> = {};
    videoClicks.forEach(c => {
      // date_str is YYYYMMDD
      const ds = c.date_str;
      if (ds && ds.length === 8) {
        const date = `${ds.slice(0,4)}-${ds.slice(4,6)}-${ds.slice(6,8)}`;
        dailyMap[date] = (dailyMap[date] || 0) + 1;
      }
    });

    const dailyTrends = Object.entries(dailyMap)
      .map(([date, clicks]) => ({ date, clicks }))
      .sort((a, b) => b.date.localeCompare(a.date));

    const peak = dailyTrends.reduce((prev, current) => 
      (prev.clicks > current.clicks) ? prev : current
    , { date: "N/A", clicks: 0 });

    // Calculate detailed sources
    const sources = Object.entries(sourceMap).map(([src, count]) => {
      const sourceClicks = videoClicks.filter(c => (c.src || "direct") === src);
      const latestClick = sourceClicks.reduce((latest, current) => {
        return new Date(current.recorded_at) > new Date(latest.recorded_at) ? current : latest;
      }, sourceClicks[0]);

      return {
        source: src,
        clicks: count,
        last_click: latestClick?.recorded_at || new Date().toISOString()
      };
    });

    return {
      videoTitle: idea.title,
      videoSlug: idea.video_id,
      source: Object.keys(sourceMap).join(", ") || "none",
      sourceBreakdown: sourceMap,
      type: idea.format || "not_specified",
      totalClicks: unique,
      uniqueSessions: unique,
      peakDate: peak.date,
      peakClicks: peak.clicks,
      dailyTrends: dailyTrends.reverse().slice(-7),
      sources
    };
  });

  // Filter out ideas that have no clicks if you want, but showing 0 is fine
  return dashboardData.filter(d => d.uniqueSessions > 0);
}
