import { NextResponse } from "next/server";
import { supabase, isMockMode } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { src, vid, fingerprint, dest } = await req.json();

    if (!src || !vid || !fingerprint) {
      return NextResponse.json({ error: "Missing required fields", destination: dest }, { status: 400 });
    }

    // Compose destination URL first
    let destination = dest || "https://yourlandingpage.com";
    const now = new Date();

    if (isMockMode) {
      console.log("Mock Mode: Skipping click tracking persistence.");
    } else {
      // 1. Compose a dedup key in DB
      const sessionKey = `${vid}:${fingerprint}`;
      
      // Check if session exists and is not expired
      const { data: session } = await supabase
        .from("click_sessions")
        .select("expires_at")
        .eq("session_key", sessionKey)
        .single();
      
      if (session && new Date(session.expires_at) > now) {
        // Session exists and valid -> do nothing
      } else {
        // 2. Set new session with 30-minute TTL
        const expiresAt = new Date(now.getTime() + 30 * 60000).toISOString();
        
        await supabase.from("click_sessions").upsert({
          session_key: sessionKey,
          vid,
          fingerprint,
          expires_at: expiresAt
        }, { onConflict: 'session_key' });

        // 3. Write a click record
        const date_str = now.toISOString().slice(0, 10).replace(/-/g, ""); // YYYYMMDD
        
        const { error } = await supabase.from("clicks").insert({
          vid,
          src,
          date_str,
        });

        if (error) {
          console.error("Error inserting click:", error);
        }
      }
    }

    // Append UTM params to destination url for final redirect
    const destUrl = new URL(destination);
    destUrl.searchParams.set("vid", vid);
    destUrl.searchParams.set("utm_source", src);
    const date_str = now.toISOString().slice(0, 10).replace(/-/g, "");
    destUrl.searchParams.set("t", date_str);

    return NextResponse.json({ success: true, destination: destUrl.toString() });

  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
