import { Suspense } from "react";
import { PageSkeleton,
  BrandBar,
  Button,
  FilterChips,
  HeroHeader,
  Rows,
  RowItem,
  StatTile,
  StatTiles,
  StatusBadge,
} from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, DELIVERABLES, brandName } from "@/lib/demo/data";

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

      <FilterChips
        items={[
          { label: "All", count: DELIVERABLES.length, active: true },
          { label: "Overdue", count: overdue },
          { label: "In review", count: inReview },
          { label: "On track", count: by("On track") },
          { label: "Delivered", count: delivered },
        ]}
      />

      <Rows>
        {DELIVERABLES.map((d, i) => (
          <RowItem
            key={d.id}
            index={String(i + 1).padStart(2, "0")}
            title={d.title}
            sub={`${brandName(d.brand)} · ${d.channel} · ${d.stage} · ${d.owner}`}
            end={
              <>
                <span className="hub-cell-sub">{d.due}</span>
                <StatusBadge label={d.status.label} tone={d.status.tone} />
              </>
            }
          />
        ))}
      </Rows>

      <p className="hub-cell-sub">Source: Campfire Hub, as of Thu 17 Dec 10:22. Finished work stays for 90 days.</p>
    </div>
  );
}
