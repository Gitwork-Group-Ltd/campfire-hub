import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Admin client, server only. Uses the Supabase secret key, which bypasses
 * row-level security, so keep its use to a few named places (currently only
 * demo sign-in) and never pass it anything from the browser.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY (server only). See ONBOARDING.md.");
  }
  return createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
