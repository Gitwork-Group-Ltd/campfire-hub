import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * Legal documents: read models for the admin editor and the public pages.
 * Drafts are visible only to admins (RLS); published ones to anyone.
 */

export const LEGAL_SLUGS = ["terms", "privacy", "cookies", "dpa", "acceptable-use"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export type LegalDocument = {
  id: string;
  slug: string;
  title: string;
  body: string;
  status: "draft" | "published";
  version: number;
  effectiveDate: string | null;
  updatedAt: string;
  updatedByName: string | null;
};

type Row = {
  id: string;
  slug: string;
  title: string;
  body: string;
  status: string;
  version: number;
  effective_date: string | null;
  updated_at: string;
};

function toView(row: Row, updatedByName: string | null = null): LegalDocument {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    body: row.body,
    status: row.status === "published" ? "published" : "draft",
    version: row.version,
    effectiveDate: row.effective_date,
    updatedAt: row.updated_at,
    updatedByName,
  };
}

const COLUMNS = "id, slug, title, body, status, version, effective_date, updated_at, updated_by";

/** Every document, for the admin editor. Includes who last touched each. */
export async function listLegalDocuments(): Promise<LegalDocument[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("legal_documents")
    .select(`${COLUMNS}, editor:updated_by(full_name)`)
    .order("title");

  return (data ?? []).map((r) => {
    const editor = r.editor as { full_name: string | null } | { full_name: string | null }[] | null;
    const name = Array.isArray(editor) ? (editor[0]?.full_name ?? null) : (editor?.full_name ?? null);
    return toView(r as Row, name);
  });
}

/** One published document, for a public legal page. Null if missing or draft. */
export async function getPublishedLegalDocument(slug: string): Promise<LegalDocument | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("legal_documents")
    .select(COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data ? toView(data as Row) : null;
}

/** Slugs of the documents that are published, for footer links etc. */
export async function listPublishedLegalLinks(): Promise<{ slug: string; title: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("legal_documents")
    .select("slug, title")
    .eq("status", "published")
    .order("title");
  return (data ?? []).map((r) => ({ slug: r.slug as string, title: r.title as string }));
}
