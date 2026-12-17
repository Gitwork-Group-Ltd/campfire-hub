import { ExternalLink } from "lucide-react";
import { Suspense } from "react";
import { Button, DataTable, HeroHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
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
  await requirePage("/tools");
  const live = TOOLS.filter((t) => t.status.label === "Live").length;

  return (
      <div className="hub-section-gap">
        <HeroHeader
          eyebrow="Workspace"
          title="Tools"
          actions={<Button variant="ghost">Add tool</Button>}
        />

        <p className="hub-note">
          One place for every tool Campfire uses, internally and with clients.
          Each card carries how to sign in, never a password.
        </p>

        <StatTiles>
          <StatTile label="Tools" value={String(TOOLS.length)} note="4 categories" />
          <StatTile label="Live" value={String(live)} note="Ready to use" tone="ok" />
          <StatTile label="Coming soon" value={String(TOOLS.length - live)} note="Being set up" tone="warn" />
          <StatTile label="Client-facing" value="5" note="Shared with accounts" />
        </StatTiles>

        <DataTable
          columns={["Tool", "Category", "Scope", "How to sign in", "Status"]}
          rows={TOOLS.map((t) => rowCells(
            t.url ? (
              <a
                href={t.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hub-cell-strong hub-tool-link"
              >
                {t.name}
                <ExternalLink size={13} strokeWidth={1.8} aria-hidden="true" />
              </a>
            ) : (
              <span className="hub-cell-strong">{t.name}</span>
            ),
            <span className="hub-cell-sub">{t.category}</span>,
            <span className="hub-cell-sub">{t.scope}</span>,
            <span className="hub-cell-sub">{t.signIn}</span>,
            <StatusBadge label={t.status.label} tone={t.status.tone} />,
          ))}
        />
      </div>
  );
}

function Loading() {
  return <p className="hub-muted">Loading…</p>;
}
