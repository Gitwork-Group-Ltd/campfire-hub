import { Suspense } from "react";
import {
  PageSkeleton,
  BrandBar,
  Card,
  CardHead,
  CardLabel,
  EmptyState,
  HeroHeader,
  SectionHeader,
  Stack,
  StatusBadge,
} from "@/components/hub/ui";
import { Segmented } from "@/components/hub/ui-client";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, REPORTS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/reports");
  const delivered = REPORTS.filter((r) => r.status.label === "Published");

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Reports · FY27" title="Reports" />

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      {/* Next report due */}
      <Card>
        <Stack gap="xtight">
          <CardLabel>Next report due</CardLabel>
          <p className="hub-figure is-row">
            Fri 15 Jan · 12:00
            <span className="hub-chip">14 working days left</span>
          </p>
          <p className="hub-subline">The December 2026 monthly report, for all brands.</p>
          <p className="hub-cell-sub">Rule: 10th UK working day of the month, 12:00 UK time, skipping bank holidays. As of Thu 17 Dec, 10:22.</p>
        </Stack>
      </Card>

      <Segmented
        align="end"
        options={[
          {
            id: "delivered",
            label: "Delivered reports",
            content: (
              <Stack gap="tight">
                <SectionHeader
                  title="Delivered reports"
                  subtitle="Newest first. Monthly reports cover every brand; campaign reports show under their brand."
                />
                <div className="hub-cardgrid">
                  {delivered.map((r, i) => (
                    <Card key={`${r.period}-${r.brand}-${i}`}>
                      <Stack gap="tight">
                        <CardHead title={r.period} sub={r.brand} size="lg" flush end={<StatusBadge label={r.delta} tone={r.deltaTone} />} />
                        <div className="hub-figrow is-2">
                          <div>
                            <CardLabel>Reach</CardLabel>
                            <p className="hub-figure-sm">{r.reach}</p>
                          </div>
                          <div>
                            <CardLabel>Engagement</CardLabel>
                            <p className="hub-figure-sm">{r.engagement}</p>
                          </div>
                        </div>
                        <span className="hub-link">Open report →</span>
                      </Stack>
                    </Card>
                  ))}
                </div>
                <p className="hub-cell-sub">
                  Source: Campfire Hub, as of Thu 17 Dec 10:22. Each download is recorded and comes through a link that works for 60 seconds; there are never public links.
                </p>
              </Stack>
            ),
          },
          {
            id: "live",
            label: "Live dashboards",
            content: (
              <Stack gap="tight">
                <SectionHeader title="Live dashboards" />
                <EmptyState
                  title="Live dashboards open in Spark"
                  note="Always-on performance from CreatorLab. Figures refresh through the day; the monthly report is the signed-off snapshot."
                />
              </Stack>
            ),
          },
        ]}
      />
    </div>
  );
}
