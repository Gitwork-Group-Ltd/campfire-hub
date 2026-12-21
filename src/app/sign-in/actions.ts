"use server";

import {
  DEFAULT_PERSONA,
  type DemoPersonaKey,
  demoLoginPassword,
  isDemoLoginEnabled,
  personaByKey,
} from "@/lib/auth/demo";
import { createClient } from "@/lib/supabase/server";

export type DemoResult = { ok: true } | { ok: false };

/**
 * Sign in a demo persona. Runs on the server and signs in with a password kept
 * in server env, which sets the session cookies. Returns { ok: false } for
 * everything (flag off, no password set, unknown persona, sign-in failed) so a
 * caller learns nothing about why.
 *
 * Every persona is a real user with a real role, so the session that follows is
 * produced by the real permission and row-level-security model. Switching
 * persona is just signing in as a different one. See src/lib/auth/demo.ts.
 */
export async function enterDemo(persona: DemoPersonaKey = DEFAULT_PERSONA): Promise<DemoResult> {
  if (!isDemoLoginEnabled()) return { ok: false };

  const chosen = personaByKey(persona);
  if (!chosen) return { ok: false };

  const password = demoLoginPassword();
  if (!password) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: chosen.email, password });
  if (error) return { ok: false };

  return { ok: true };
}
