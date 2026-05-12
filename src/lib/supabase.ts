import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const isPlaceholder = 
  !supabaseUrl || 
  !supabaseAnonKey || 
  supabaseUrl.includes("your-project") || 
  supabaseAnonKey.includes("your-anon-key");

export const isMockMode = isPlaceholder;

if (isPlaceholder) {
  console.warn("⚠️ Running in MOCK MODE: Supabase credentials are missing or placeholders. Data will be local-only.");
}

export const supabase = createClient(
  isPlaceholder ? "https://placeholder.supabase.co" : supabaseUrl,
  isPlaceholder ? "placeholder" : supabaseAnonKey
);
