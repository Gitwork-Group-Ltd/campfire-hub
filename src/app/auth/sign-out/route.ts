import { NextResponse } from "next/server";
import { withRoute } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

export const POST = withRoute("/auth/sign-out", async (request) => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/sign-in", request.url), { status: 303 });
});
