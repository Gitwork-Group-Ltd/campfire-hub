"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

type SaveInput = {
  id: string;
  title: string;
  body: string;
  effectiveDate?: string | null;
};

const TITLE_MAX = 120;
const BODY_MAX = 50000;

/** Save edits to a document. Status is untouched, so a draft stays a draft. */
export async function saveLegalDocument(input: SaveInput): Promise<ActionResult> {
  const access = await requirePermission("accounts.manage");

  const title = (input.title ?? "").trim();
  const body = input.body ?? "";
  if (title.length === 0) return { ok: false, error: "Give the document a title." };
  if (title.length > TITLE_MAX) return { ok: false, error: `Keep the title under ${TITLE_MAX} characters.` };
  if (body.trim().length === 0) return { ok: false, error: "The document can't be empty." };
  if (body.length > BODY_MAX) return { ok: false, error: "This document is too long to save." };

  const effective = (input.effectiveDate ?? "").trim();
  if (effective && !/^\d{4}-\d{2}-\d{2}$/.test(effective)) {
    return { ok: false, error: "Use a date like 2026-12-31." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("legal_documents")
    .update({
      title,
      body,
      effective_date: effective || null,
      updated_at: new Date().toISOString(),
      updated_by: access.userId,
    })
    .eq("id", input.id);
  if (error) return { ok: false, error: "The change didn't save. Try again." };

  revalidatePath("/legal");
  revalidatePath(`/legal/${input.id}`);
  return { ok: true };
}

/** Publish a document: it becomes visible on its public page. */
export async function publishLegalDocument(id: string): Promise<ActionResult> {
  const access = await requirePermission("accounts.manage");
  const supabase = await createClient();

  const { data: current } = await supabase
    .from("legal_documents")
    .select("version, effective_date")
    .eq("id", id)
    .maybeSingle();
  if (!current) return { ok: false, error: "That document no longer exists." };

  const { error } = await supabase
    .from("legal_documents")
    .update({
      status: "published",
      version: (current.version ?? 1) + 1,
      effective_date: current.effective_date ?? new Date().toISOString().slice(0, 10),
      updated_at: new Date().toISOString(),
      updated_by: access.userId,
    })
    .eq("id", id);
  if (error) return { ok: false, error: "Could not publish. Try again." };

  revalidatePath("/legal");
  return { ok: true };
}

/** Pull a document back to draft, so it leaves its public page. */
export async function unpublishLegalDocument(id: string): Promise<ActionResult> {
  const access = await requirePermission("accounts.manage");
  const supabase = await createClient();
  const { error } = await supabase
    .from("legal_documents")
    .update({ status: "draft", updated_at: new Date().toISOString(), updated_by: access.userId })
    .eq("id", id);
  if (error) return { ok: false, error: "Could not unpublish. Try again." };

  revalidatePath("/legal");
  return { ok: true };
}
