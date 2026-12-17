import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";
import { APPROVALS, DELIVERABLES, TOOLS } from "@/lib/demo/data";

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

  const approvals = APPROVALS.slice(0, 3);
  const delivery = DELIVERABLES.slice(0, 4);
  const clientTools = TOOLS.filter((t) => t.scope !== "Campfire only").slice(0, 4);

  return (
    <HubShell access={access} current="/accounts">
      <div className="hub-section-gap">
        <div>
          <p style={{ margin: "0 0 var(--cf-space-4)" }}>
            <Link href="/accounts" className="hub-link">
              ← All accounts
            </Link>
          </p>
          <PageHeader
            title={account.name}
            subtitle="The client's own view: what's waiting on them, what's live, how it's performing, and the tools they use. This is what a client user sees when they sign in."
            action={<span className="hub-chip">Client view</span>}
          />
        </div>

        {/* Overview */}
        <StatTiles>
          <StatTile label="Waiting on you" value={String(approvals.filter((a) => a.status.tone === "warn").length)} note="Approvals to review" tone="warn" />
          <StatTile label="Delivered this month" value="64" unit="%" note="On plan" tone="ok" />
          <StatTile label="Next report" value="Fri 15 Jan" note="December wrap-up" />
          <StatTile label="Live campaigns" value="2" note="Winter Glow, Studio Sessions" />
        </StatTiles>

        {/* Approvals */}
        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            Needs your approval
          </h2>
          <div className="hub-card" style={{ padding: 0 }}>
            {approvals.map((a, i) => (
              <div
                key={a.item}
                className="hub-approval-row"
                style={{ borderTop: i === 0 ? "none" : "1px solid var(--cf-border-on-dark)" }}
              >
                <div style={{ minWidth: 0 }}>
                  <p className="hub-cell-strong" style={{ margin: 0 }}>
                    {a.item}
                  </p>
                  <p className="hub-subline" style={{ margin: "2px 0 0" }}>
                    {a.type} · submitted {a.submitted}
                  </p>
                </div>
                <div className="hub-row" style={{ flexWrap: "nowrap" }}>
                  <StatusBadge label={a.status.label} tone={a.status.tone} />
                  <span className="hub-btn-ghost hub-btn-sm">Request changes</span>
                  <span className="hub-btn-solid hub-btn-sm">Approve</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Delivery */}
        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            Delivery
          </h2>
          <div className="hub-card">
            <p className="hub-card-label">This week&apos;s update</p>
            <p style={{ margin: "0 0 var(--cf-space-2)", color: "var(--cf-on-dark)" }}>
              Winter Glow is pacing well, the hero film is in final edit for Thursday, and two creator posts are
              with you to approve. Next week we move into the New Year teaser.
            </p>
            <p className="hub-subline">Posted by Priya Nair · Mon 15 Dec</p>
          </div>
          <DataTable
            columns={["What", "Stage", "Due", "Status"]}
            rows={delivery.map((d) => rowCells(
              <span className="hub-cell-strong">{d.title}</span>,
              <span className="hub-cell-sub">{d.stage}</span>,
              <span className="hub-cell-sub">{d.due}</span>,
              <StatusBadge label={d.status.label} tone={d.status.tone} />,
            ))}
          />
        </section>

        {/* Performance */}
        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <div className="hub-pagehead">
            <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
              Performance
            </h2>
            <span className="hub-subline">From CreatorLab · last updated 12 min ago</span>
          </div>
          <StatTiles>
            <StatTile label="Reach (Nov)" value="1.6M" note="+21% vs October" tone="ok" />
            <StatTile label="Engagements" value="118k" note="+18% vs October" tone="ok" />
            <StatTile label="Engagement rate" value="4.6" unit="%" note="Above benchmark" tone="ok" />
            <StatTile label="Creator posts" value="24" note="6 creators" />
          </StatTiles>
        </section>

        {/* Tools */}
        <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            Tools
          </h2>
          <div className="hub-tiles">
            {clientTools.map((t) => (
              <div key={t.name} className="hub-card">
                <div className="hub-pagehead" style={{ gap: "var(--cf-space-3)" }}>
                  <p className="hub-cell-strong" style={{ margin: 0 }}>
                    {t.name}
                  </p>
                  <StatusBadge label={t.status.label} tone={t.status.tone} />
                </div>
                <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)" }}>
                  {t.category} · {t.signIn}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </HubShell>
  );
}
