"use server";

import { demoLoginEmail, demoLoginPassword, isDemoLoginEnabled } from "@/lib/auth/demo";
import { createClient } from "@/lib/supabase/server";

export type DemoResult = { ok: true } | { ok: false };

/**
 * Sign in the demo user. Runs on the server and signs in with a password kept
 * in server env, which sets the session cookies. Returns { ok: false } for
 * everything (flag off, no password set, sign-in failed) so a caller learns
 * nothing about why. On success the caller navigates to home.
 */
export async function enterDemo(): Promise<DemoResult> {
  if (!isDemoLoginEnabled()) return { ok: false };
  const password = demoLoginPassword();
  if (!password) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: demoLoginEmail(), password });
  if (error) return { ok: false };

  return { ok: true };
}
