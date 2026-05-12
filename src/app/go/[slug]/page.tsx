import { cookies, headers } from "next/headers";
import { supabase } from "@/lib/supabase";
import { redirect } from "next/navigation";

export default async function TrackingRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const cookieStore = await cookies();
  const headerList = await headers();
  
  const utmSource = (resolvedSearchParams.utm_source as string) || "direct";
  const utmType = (resolvedSearchParams.type as string) || (resolvedSearchParams.utm_medium as string) || "not_specified";
  const sessionCookieName = `v_session_${slug}`;
  const hasSession = cookieStore.has(sessionCookieName);

  // 1. Get destination URL from trackers table first, then fallback
  let destination = (resolvedSearchParams.dest as string) || "https://yourlandingpage.com";
  
  const { data: tracker } = await supabase
    .from("trackers")
    .select("landing_url")
    .eq("utm_id", slug)
    .eq("utm_source", utmSource)
    .single();

  if (tracker?.landing_url) {
    destination = tracker.landing_url;
  } else {
    // Legacy fallback to video_mappings
    const { data: mapping } = await supabase
      .from("video_mappings")
      .select("destination_url")
      .eq("utm_content", slug)
      .single();

    if (mapping?.destination_url) {
      destination = mapping.destination_url;
    }
  }

  // 2. Track the click with consistent columns
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0].replace(/-/g, ''); // YYYYMMDD

  const { error } = await supabase.from("clicks").insert({
    utm_id: slug,
    utm_source: utmSource,
    utm_type: utmType,
    date_str: dateStr,
    ip: headerList.get("x-forwarded-for") || "unknown",
    user_agent: headerList.get("user-agent") || "unknown",
    referrer: headerList.get("referer") || "unknown",
  });

  if (error) console.error("Error logging click:", error);

  // 3. Set session cookie
  if (!hasSession) {
    cookieStore.set(sessionCookieName, "1", { 
      path: "/", 
      maxAge: 60 * 60 * 24, 
      httpOnly: true 
    });
  }

  // 4. Redirect
  const destUrl = new URL(destination);
  destUrl.searchParams.set("utm_id", slug);
  destUrl.searchParams.set("utm_source", utmSource);
  if (utmType !== "not_specified") destUrl.searchParams.set("utm_type", utmType);

  redirect(destUrl.toString());
}
