import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requirePage } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

type Params = { accountId: string };

export default function AccountPage({ params }: { params: Promise<Params> }) {
  return (
    <main className="page">
      <p>
        <Link href="/accounts">All accounts</Link>
      </p>
      <Suspense fallback={<p>Loading account…</p>}>
        <Account params={params} />
      </Suspense>
    </main>
  );
}

async function Account({ params }: { params: Promise<Params> }) {
  const { accountId } = await params;
  await requirePage("/accounts/[accountId]", { accountId });

  const supabase = await createClient();
  const { data: account } = await supabase
    .from("accounts")
    .select("id, name, is_demo")
    .eq("id", accountId)
    .maybeSingle();

  if (!account) notFound();

  return (
    <div className="stack">
      <h1 className="page-title">{account.name}</h1>
      {account.is_demo ? <p className="alert alert-success">This is the demo account. All data is made up.</p> : null}
      <div className="empty">
        <p className="body-large">Overview, approvals and delivery for this account will appear here.</p>
      </div>
    </div>
  );
}
