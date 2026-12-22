import { Suspense } from "react";
import { PageSkeleton, Button, HeroHeader, StatTile, StatTiles } from "@/components/hub/ui";
import { ToolsGrid } from "@/components/hub/tools-grid";
import { requirePage } from "@/lib/auth/guard";
import { TOOLS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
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
        One place for every tool Campfire uses, internally and with clients. Each
        card carries how to sign in, never a password.
      </p>

      <StatTiles>
        <StatTile label="Tools" value={String(TOOLS.length)} note="4 categories" />
        <StatTile label="Live" value={String(live)} note="Ready to use" tone="ok" />
        <StatTile label="Coming soon" value={String(TOOLS.length - live)} note="Being set up" tone="warn" />
        <StatTile label="Client-facing" value="5" note="Shared with accounts" />
      </StatTiles>

      <ToolsGrid tools={TOOLS} />
    </div>
  );
}
