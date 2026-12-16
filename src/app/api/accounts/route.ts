import { NextResponse } from "next/server";
import { withRoute } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

/** The accounts the caller may see. Row-level security does the scoping. */
export const GET = withRoute("/api/accounts", async () => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("accounts")
    .select("id, name, is_demo")
    .is("archived_at", null)
    .order("name");

  if (error) return NextResponse.json({ error: "Could not load accounts" }, { status: 500 });
  return NextResponse.json({ accounts: data });
});
