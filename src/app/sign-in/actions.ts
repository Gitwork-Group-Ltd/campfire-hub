"use server";

import { demoLoginEmail, isDemoLoginEnabled } from "@/lib/auth/demo";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type DemoResult = { ok: true } | { ok: false };

/**
 * Sign in the demo user. The whole thing runs on the server:
 *   1. Mint a one-time 6-digit code for the demo user (admin, service key).
 *   2. Verify it as that user, which sets the session cookies.
 * Returns { ok: false } for everything (flag off, no demo user, bad code) so a
 * caller learns nothing about why. On success the caller navigates to home.
 */
export async function enterDemo(): Promise<DemoResult> {
  if (!isDemoLoginEnabled()) return { ok: false };
  const email = demoLoginEmail();

  const admin = createAdminClient();
  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const code = link?.properties?.email_otp;
  if (linkError || !code) return { ok: false };

  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (verifyError) return { ok: false };

  return { ok: true };
}
