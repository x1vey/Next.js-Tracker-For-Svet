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
  
  const sessionCookieName = `v_session_${slug}`;
  const hasSession = cookieStore.has(sessionCookieName);

  // 1. Get destination URL
  let destination = (resolvedSearchParams.dest as string) || "https://yourlandingpage.com";
  
  const { data: mapping } = await supabase
    .from("video_mappings")
    .select("destination_url")
    .eq("utm_content", slug)
    .single();

  if (mapping?.destination_url) {
    destination = mapping.destination_url;
  }

  // 2. Track the click with Source, Video ID (slug), and Type
  // Note: Ensure you run "ALTER TABLE clicks ADD COLUMN type TEXT;" in Supabase
  const { error } = await supabase.from("clicks").insert({
    utm_source: (resolvedSearchParams.utm_source as string) || "direct",
    utm_content: slug,
    type: (resolvedSearchParams.type as string) || (resolvedSearchParams.utm_medium as string) || "not_specified", // Capturing the TYPE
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
  destUrl.searchParams.set("utm_content", slug);
  if (resolvedSearchParams.utm_source) destUrl.searchParams.set("utm_source", resolvedSearchParams.utm_source as string);
  if (resolvedSearchParams.type) destUrl.searchParams.set("type", resolvedSearchParams.type as string);

  redirect(destUrl.toString());
}
