import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { requirePage } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

type Params = { accountId: string };

export default function AccountPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense
      fallback={
        <div className="hub">
          <main className="hub-main">
            <p className="hub-muted">Loading account…</p>
          </main>
        </div>
      }
    >
      <Account params={params} />
    </Suspense>
  );
}

async function Account({ params }: { params: Promise<Params> }) {
  const { accountId } = await params;
  const access = await requirePage("/accounts/[accountId]", { accountId });

  const supabase = await createClient();
  const { data: account } = await supabase
    .from("accounts")
    .select("id, name, is_demo")
    .eq("id", accountId)
    .maybeSingle();

  if (!account) notFound();

  return (
    <HubShell access={access} current="/accounts">
      <p style={{ marginBottom: "var(--cf-space-4)" }}>
        <Link href="/accounts" className="hub-link">
          ← All accounts
        </Link>
      </p>
      <div className="hub-row" style={{ marginBottom: "var(--cf-space-5)" }}>
        <h1 className="hub-page-title" style={{ margin: 0 }}>
          {account.name}
        </h1>
        {account.is_demo ? <span className="hub-chip">Demo · made-up data</span> : null}
      </div>
      <div className="hub-card">
        <p className="hub-muted">Overview, approvals and delivery for this brand will appear here.</p>
      </div>
    </HubShell>
  );
}
