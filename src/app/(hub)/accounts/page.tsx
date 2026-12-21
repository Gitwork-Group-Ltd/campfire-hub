import { Suspense } from "react";
import { PageSkeleton, Card, LinkCard, PageHeader } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

export default function AccountsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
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
      <div className="hub-section-gap">
        <PageHeader
          title="Accounts"
          subtitle={
            access.seeAllAccounts
              ? "Every brand you look after. Open one to see the client's own view."
              : "The brands you can see. Open one to see the client's own view."
          }
        />

        {error ? (
          <p role="alert" className="alert alert-error">
            Accounts could not be loaded. Refresh the page, and if it keeps happening tell the Hub team.
          </p>
        ) : accounts.length === 0 ? (
          <Card>
            <p className="hub-muted">No accounts yet. Brands you are added to will appear here.</p>
          </Card>
        ) : (
          <div className="hub-tiles">
            {accounts.map((account) => (
              <LinkCard
                key={account.id}
                href={`/accounts/${account.id}`}
                title={account.name}
                badge={account.is_demo ? <span className="hub-chip">Demo</span> : undefined}
                cta="Open client view →"
              >
                Overview, approvals, delivery, performance and tools
              </LinkCard>
            ))}
          </div>
        )}
      </div>
  );
}
