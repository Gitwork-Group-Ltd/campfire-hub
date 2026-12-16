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
      <h1 className="hub-page-title">Accounts</h1>
      <p className="hub-subline" style={{ marginBottom: "var(--cf-space-6)" }}>
        {access.seeAllAccounts ? "Every brand you look after." : "The brands you can see."}
      </p>

      {error ? (
        <p role="alert" className="alert alert-error">
          Accounts could not be loaded. Refresh the page, and if it keeps happening tell the Hub team.
        </p>
      ) : accounts.length === 0 ? (
        <div className="hub-card">
          <p className="hub-muted">No accounts yet. Brands you are added to will appear here.</p>
        </div>
      ) : (
        <div className="hub-card">
          <ul className="hub-section-gap" style={{ margin: 0, padding: 0, listStyle: "none", gap: "var(--cf-space-3)" }}>
            {accounts.map((account) => (
              <li key={account.id}>
                <Link href={`/accounts/${account.id}`} className="hub-link">
                  {account.name}
                  {account.is_demo ? " (demo)" : ""}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </HubShell>
  );
}
