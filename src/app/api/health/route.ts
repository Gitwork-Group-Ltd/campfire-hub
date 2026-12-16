import { NextResponse } from "next/server";
import { withRoute } from "@/lib/auth/guard";

export const GET = withRoute("/api/health", () => NextResponse.json({ ok: true }));
