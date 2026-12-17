import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { TOOLS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/tools");
  const live = TOOLS.filter((t) => t.status.label === "Live").length;

  return (
    <HubShell access={access} current="/tools">
      <div className="hub-section-gap">
        <PageHeader
          title="Tools"
          subtitle="One place for every tool Campfire uses, internally and with clients. Each card carries how to sign in, never a password."
          action={<span className="hub-btn-ghost">Add tool</span>}
        />

        <StatTiles>
          <StatTile label="Tools" value={String(TOOLS.length)} note="4 categories" />
          <StatTile label="Live" value={String(live)} note="Ready to use" tone="ok" />
          <StatTile label="Coming soon" value={String(TOOLS.length - live)} note="Being set up" tone="warn" />
          <StatTile label="Client-facing" value="5" note="Shared with accounts" />
        </StatTiles>

        <DataTable
          columns={["Tool", "Category", "Scope", "How to sign in", "Status"]}
          rows={TOOLS.map((t) => rowCells(
            <span className="hub-cell-strong">{t.name}</span>,
            <span className="hub-cell-sub">{t.category}</span>,
            <span className="hub-cell-sub">{t.scope}</span>,
            <span className="hub-cell-sub">{t.signIn}</span>,
            <StatusBadge label={t.status.label} tone={t.status.tone} />,
          ))}
        />
      </div>
    </HubShell>
  );
}

function Loading() {
  return (
    <div className="hub">
      <main className="hub-main">
        <p className="hub-muted">Loading…</p>
      </main>
    </div>
  );
}
