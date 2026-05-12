import { supabase } from "./supabase";

const AUTH_KEY = "utm_tracker_auth";

export function isAuthenticated(): boolean {
  // TODO: Re-enable auth later
  return true;
}

export async function signIn(email: string, password: string): Promise<boolean> {
  // Query the users table provided in the SQL
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .eq("password", password) // Note: In production, password should be hashed/compared properly
    .single();

  if (data && !error) {
    localStorage.setItem(AUTH_KEY, "true");
    localStorage.setItem("user_name", data.name);
    return true;
  }
  
  return false;
}

export function signOut(): void {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem("user_name");
}
