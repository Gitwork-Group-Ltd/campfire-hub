import { Suspense } from "react";
import { PageSkeleton, BrandBar, Button, HeroHeader, StatTile, StatTiles } from "@/components/hub/ui";
import { WorkBoard } from "@/components/hub/work-board";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, DELIVERABLES } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/work");
  const by = (label: string) => DELIVERABLES.filter((d) => d.status.label === label).length;
  const overdue = DELIVERABLES.filter((d) => d.status.tone === "bad").length;
  const inReview = by("In review");
  const delivered = DELIVERABLES.filter((d) => d.status.tone === "accent").length;

  return (
    <div className="hub-section-gap">
      <HeroHeader
        eyebrow="Work · FY27"
        title="Work"
        actions={<Button variant="solid" size="sm">New deliverable</Button>}
      />

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <StatTiles>
        <StatTile label="Overdue" value={String(overdue)} note="Needs attention today" tone="bad" />
        <StatTile label="In review" value={String(inReview)} note="Waiting on sign-off" tone="warn" />
        <StatTile label="Due this week" value="4" note="Across 4 brands" />
        <StatTile label="Delivered in Dec" value={String(delivered + 11)} note="+3 vs last month" tone="ok" />
      </StatTiles>

      <WorkBoard items={DELIVERABLES} />

      <p className="hub-cell-sub">Source: Campfire Hub, as of Thu 17 Dec 10:22. Finished work stays for 90 days.</p>
    </div>
  );
}
