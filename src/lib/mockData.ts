export interface DailyClick {
  date: string;
  clicks: number;
  uniqueSessions: number;
}

export interface VideoClickData {
  id: string;
  videoSlug: string;       // utm_content
  videoTitle: string;
  source: string;           // utm_source
  totalClicks: number;
  uniqueSessions: number;
  peakDate: string;
  peakDateClicks: number;
  dailyClicks: DailyClick[];
}

export const mockVideoData: VideoClickData[] = [
  {
    id: "1",
    videoSlug: "options-trading-basics",
    videoTitle: "Options Trading Basics for Beginners (2026)",
    source: "youtube",
    totalClicks: 1450,
    uniqueSessions: 1120,
    peakDate: "2026-05-02",
    peakDateClicks: 450,
    dailyClicks: [
      { date: "2026-05-01", clicks: 120, uniqueSessions: 95 },
      { date: "2026-05-02", clicks: 450, uniqueSessions: 380 },
      { date: "2026-05-03", clicks: 310, uniqueSessions: 240 },
      { date: "2026-05-04", clicks: 180, uniqueSessions: 145 },
      { date: "2026-05-05", clicks: 220, uniqueSessions: 160 },
      { date: "2026-05-06", clicks: 90, uniqueSessions: 55 },
      { date: "2026-05-07", clicks: 80, uniqueSessions: 45 },
    ],
  },
  {
    id: "2",
    videoSlug: "crypto-bull-run",
    videoTitle: "Why the 2026 Crypto Bull Run is Different",
    source: "youtube",
    totalClicks: 3200,
    uniqueSessions: 2650,
    peakDate: "2026-05-05",
    peakDateClicks: 1200,
    dailyClicks: [
      { date: "2026-05-01", clicks: 50, uniqueSessions: 42 },
      { date: "2026-05-02", clicks: 80, uniqueSessions: 68 },
      { date: "2026-05-03", clicks: 110, uniqueSessions: 95 },
      { date: "2026-05-04", clicks: 900, uniqueSessions: 740 },
      { date: "2026-05-05", clicks: 1200, uniqueSessions: 1005 },
      { date: "2026-05-06", clicks: 640, uniqueSessions: 520 },
      { date: "2026-05-07", clicks: 220, uniqueSessions: 180 },
    ],
  },
  {
    id: "3",
    videoSlug: "day-trading-live",
    videoTitle: "Live Day Trading — Making $500 in 10 Minutes",
    source: "instagram",
    totalClicks: 850,
    uniqueSessions: 680,
    peakDate: "2026-05-05",
    peakDateClicks: 500,
    dailyClicks: [
      { date: "2026-05-01", clicks: 0, uniqueSessions: 0 },
      { date: "2026-05-02", clicks: 0, uniqueSessions: 0 },
      { date: "2026-05-03", clicks: 0, uniqueSessions: 0 },
      { date: "2026-05-04", clicks: 0, uniqueSessions: 0 },
      { date: "2026-05-05", clicks: 500, uniqueSessions: 410 },
      { date: "2026-05-06", clicks: 250, uniqueSessions: 190 },
      { date: "2026-05-07", clicks: 100, uniqueSessions: 80 },
    ],
  },
  {
    id: "4",
    videoSlug: "portfolio-review",
    videoTitle: "Reviewing My $100k Portfolio Live",
    source: "facebook",
    totalClicks: 620,
    uniqueSessions: 510,
    peakDate: "2026-05-03",
    peakDateClicks: 200,
    dailyClicks: [
      { date: "2026-05-01", clicks: 80, uniqueSessions: 65 },
      { date: "2026-05-02", clicks: 110, uniqueSessions: 90 },
      { date: "2026-05-03", clicks: 200, uniqueSessions: 170 },
      { date: "2026-05-04", clicks: 90, uniqueSessions: 72 },
      { date: "2026-05-05", clicks: 60, uniqueSessions: 48 },
      { date: "2026-05-06", clicks: 45, uniqueSessions: 35 },
      { date: "2026-05-07", clicks: 35, uniqueSessions: 30 },
    ],
  },
  {
    id: "5",
    videoSlug: "market-crash-analysis",
    videoTitle: "Is the Market About to Crash? Full Analysis",
    source: "youtube",
    totalClicks: 2100,
    uniqueSessions: 1800,
    peakDate: "2026-05-04",
    peakDateClicks: 680,
    dailyClicks: [
      { date: "2026-05-01", clicks: 200, uniqueSessions: 170 },
      { date: "2026-05-02", clicks: 350, uniqueSessions: 300 },
      { date: "2026-05-03", clicks: 400, uniqueSessions: 340 },
      { date: "2026-05-04", clicks: 680, uniqueSessions: 580 },
      { date: "2026-05-05", clicks: 250, uniqueSessions: 210 },
      { date: "2026-05-06", clicks: 130, uniqueSessions: 115 },
      { date: "2026-05-07", clicks: 90, uniqueSessions: 85 },
    ],
  },
];
