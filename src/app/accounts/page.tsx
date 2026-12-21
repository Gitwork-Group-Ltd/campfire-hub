import Link from "next/link";
import { Suspense } from "react";
import { requirePage } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

export default function AccountsPage() {
  return (
    <main className="page">
      <h1 className="page-title">Accounts</h1>
      <Suspense fallback={<p>Loading accounts…</p>}>
        <AccountList />
      </Suspense>
    </main>
  );
}

async function AccountList() {
  await requirePage("/accounts");
  const supabase = await createClient();
  // No filter needed: row-level security returns only accounts this person may see.
  const { data: accounts, error } = await supabase
    .from("accounts")
    .select("id, name, is_demo")
    .is("archived_at", null)
    .order("name");

  if (error) {
    return (
      <p role="alert" className="alert alert-error">
        Accounts could not be loaded. Refresh the page, and if it keeps happening tell the Hub team.
      </p>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="empty">
        <p className="body-large">No accounts yet. Accounts you are added to will appear here.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <ul className="list">
        {accounts.map((account) => (
          <li key={account.id}>
            <Link href={`/accounts/${account.id}`}>
              {account.name}
              {account.is_demo ? " (demo)" : ""}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
