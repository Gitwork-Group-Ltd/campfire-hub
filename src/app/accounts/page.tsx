import Link from "next/link";
import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { requirePage } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

export default function AccountsPage() {
  return (
    <Suspense
      fallback={
        <div className="hub">
          <main className="hub-main">
            <p className="hub-muted">Loading accounts…</p>
          </main>
        </div>
      }
    >
      <AccountList />
    </Suspense>
  );
}

async function AccountList() {
  const access = await requirePage("/accounts");
  const supabase = await createClient();
  // No filter needed: row-level security returns only accounts this person may see.
  const { data: accounts, error } = await supabase
    .from("accounts")
    .select("id, name, is_demo")
    .is("archived_at", null)
    .order("name");

  return (
    <HubShell access={access} current="/accounts">
      <div className="hub-section-gap">
        <div>
          <h1 className="hub-page-title" style={{ margin: 0 }}>
            Accounts
          </h1>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)" }}>
            {access.seeAllAccounts ? "Every brand you look after. Open one to see the client's own view." : "The brands you can see. Open one to see the client's own view."}
          </p>
        </div>

        {error ? (
          <p role="alert" className="alert alert-error">
            Accounts could not be loaded. Refresh the page, and if it keeps happening tell the Hub team.
          </p>
        ) : accounts.length === 0 ? (
          <div className="hub-card">
            <p className="hub-muted">No accounts yet. Brands you are added to will appear here.</p>
          </div>
        ) : (
          <div className="hub-tiles">
            {accounts.map((account) => (
              <Link key={account.id} href={`/accounts/${account.id}`} className="hub-card hub-account-card">
                <div className="hub-pagehead" style={{ gap: "var(--cf-space-3)" }}>
                  <p className="hub-cell-strong" style={{ margin: 0, fontSize: "18px" }}>
                    {account.name}
                  </p>
                  {account.is_demo ? <span className="hub-chip">Demo</span> : null}
                </div>
                <p className="hub-subline" style={{ marginTop: "var(--cf-space-3)" }}>
                  Overview, approvals, delivery, performance and tools
                </p>
                <p className="hub-link" style={{ marginTop: "var(--cf-space-4)" }}>
                  Open client view →
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </HubShell>
  );
}
