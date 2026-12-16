import type { SupabaseClient } from "@supabase/supabase-js";
import { parseAccess, SIGNED_OUT, type AuthState } from "./access";

/**
 * Work out who is asking. getClaims() verifies the session token; my_access()
 * reads their role, permissions and accounts from the database.
 * Shared by the proxy and the server guard so both reach the same answer.
 */
export async function loadAuthState(supabase: SupabaseClient): Promise<AuthState> {
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return SIGNED_OUT;

  const { data: raw, error: accessError } = await supabase.rpc("my_access");
  if (accessError) throw new Error(`Could not load access: ${accessError.message}`);

  return { signedIn: true, access: parseAccess(raw) };
}
