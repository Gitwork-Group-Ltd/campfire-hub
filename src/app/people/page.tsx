import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { PEOPLE, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/people");
  const approvers = PEOPLE.filter((p) => p.access.label === "Approver").length;

  return (
    <HubShell access={access} current="/people">
      <div className="hub-section-gap">
        <PageHeader
          title="People"
          subtitle="The client-side contacts with access to Hub, what they can do, and when they were last in."
          action={<span className="hub-btn-ghost">Invite person</span>}
        />

        <StatTiles>
          <StatTile label="Client users" value={String(PEOPLE.length)} note="Across 5 brands" />
          <StatTile label="Approvers" value={String(approvers)} note="Can sign off work" tone="accent" />
          <StatTile label="Viewers" value={String(PEOPLE.length - approvers)} note="Read-only access" />
          <StatTile label="Pending invites" value="1" note="Awaiting first sign-in" tone="warn" />
        </StatTiles>

        <DataTable
          columns={["Name", "Brand", "Role", "Access", "Last active"]}
          rows={PEOPLE.map((p) => rowCells(
            <span className="hub-cell-strong">{p.name}</span>,
            brandName(p.brand),
            <span className="hub-cell-sub">{p.role}</span>,
            <StatusBadge label={p.access.label} tone={p.access.tone} />,
            <span className="hub-cell-sub">{p.last}</span>,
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
