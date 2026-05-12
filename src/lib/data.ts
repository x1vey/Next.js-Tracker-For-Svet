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
  const { data: trackers } = await supabase.from("trackers").select("*");
  
  if (!ideas && !trackers) return [];

  const { data: clicks } = await supabase
    .from("clicks")
    .select("*")
    .order("recorded_at", { ascending: false });

  if (!clicks) return [];

  // Merge content_ideas and trackers into a single set of tracking targets
  const trackingTargets: { utm_id: string; title: string; format: string }[] = [];
  
  ideas?.forEach(idea => {
    if (idea.video_id) {
      trackingTargets.push({ 
        utm_id: idea.video_id, 
        title: idea.title, 
        format: idea.format || 'long-form' 
      });
    }
  });

  trackers?.forEach(tracker => {
    if (!trackingTargets.find(t => t.utm_id === tracker.utm_id)) {
      trackingTargets.push({ 
        utm_id: tracker.utm_id, 
        title: `Tracker: ${tracker.utm_id}`, 
        format: 'tracking-link' 
      });
    }
  });

  const dashboardData: DashboardStats[] = trackingTargets.map((target) => {
    const videoClicks = clicks.filter(c => c.utm_id === target.utm_id);
    
    // Group by source
    const sourceMap: Record<string, number> = {};
    videoClicks.forEach(c => {
      const src = c.utm_source || "direct";
      sourceMap[src] = (sourceMap[src] || 0) + 1;
    });

    const dailyMap: Record<string, number> = {};
    videoClicks.forEach(c => {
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

    const sources = Object.entries(sourceMap).map(([src, count]) => {
      const sourceClicks = videoClicks.filter(c => (c.utm_source || "direct") === src);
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
      videoTitle: target.title,
      videoSlug: target.utm_id,
      source: Object.keys(sourceMap).join(", ") || "none",
      sourceBreakdown: sourceMap,
      type: target.format,
      totalClicks: videoClicks.length,
      uniqueSessions: videoClicks.length,
      peakDate: peak.date,
      peakClicks: peak.clicks,
      dailyTrends: dailyTrends.reverse().slice(-7),
      sources
    };
  });

  return dashboardData.filter(d => d.totalClicks > 0);
}
