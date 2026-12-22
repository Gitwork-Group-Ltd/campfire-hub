import { Suspense } from "react";
import {
  BrandBar,
  DataTable,
  EmptyState,
  HeroHeader,
  PageSkeleton,
  SectionHeader,
  Stack,
  StatCard,
  StatusBadge,
  Tag,
  rowCells,
} from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, COMMUNITY_FLAGS, COMMUNITY_SUMMARY, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/community");

  const open = COMMUNITY_FLAGS.filter((f) => f.status.label === "Open").length;
  const awaiting = COMMUNITY_FLAGS.filter((f) => f.status.label === "Awaiting client").length;

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Community · December" title="Community" />

      <div className="hub-grid hub-grid-3">
        <StatCard
          label="Flagged to you"
          value={String(awaiting)}
          foot={<p className="hub-subline">Waiting on a client decision</p>}
        />
        <StatCard
          label="Open across the team"
          value={String(open)}
          foot={<p className="hub-subline">Being handled by your community managers</p>}
        />
        <StatCard
          label="Logged this month"
          value={COMMUNITY_SUMMARY.hoursLogged}
          unit="h"
          foot={
            <p className="hub-subline">
              {COMMUNITY_SUMMARY.commentsHandled} comments handled · {COMMUNITY_SUMMARY.responseTime} median reply
            </p>
          }
        />
      </div>

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <Stack gap="snug">
        <SectionHeader title="Flagged to you" subtitle="What your community managers want you to see or decide." />
        {COMMUNITY_FLAGS.length === 0 ? (
          <EmptyState title="Nothing flagged" note="Your community managers will raise anything that needs you here." />
        ) : (
          <DataTable
            columns={["Issue", "Brand", "Channel", "Category", "Raised", "Owner", "Status"]}
            rows={COMMUNITY_FLAGS.map((f) =>
              rowCells(
                <span className="hub-cell-strong">{f.title}</span>,
                brandName(f.brand),
                <span className="hub-cell-sub">{f.channel}</span>,
                <Tag>{f.category}</Tag>,
                <span className="hub-cell-sub">{f.raised}</span>,
                f.owner,
                <StatusBadge label={f.status.label} tone={f.status.tone} />,
              ),
            )}
          />
        )}
      </Stack>
    </div>
  );
}
