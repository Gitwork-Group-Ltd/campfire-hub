import { Suspense } from "react";
import { PageSkeleton, BrandBar, Card, CardHead, EmptyState, FilterChips, HeroHeader, Meter, Stack, StatusBadge, brandMeterTone } from "@/components/hub/ui";
import { Segmented } from "@/components/hub/ui-client";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, CAMPAIGNS, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/campaigns");

  const count = (label: string) => CAMPAIGNS.filter((c) => c.status.label === label).length;

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Campaigns · FY27" title="Campaigns" />

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <Segmented
        align="end"
        options={[
          {
            id: "campaigns",
            label: "Campaigns",
            content: (
              <Stack gap="tight">
                <FilterChips
                  items={[
                    { label: "Everyone", count: CAMPAIGNS.length, active: true },
                    { label: "Live", count: count("Live") },
                    { label: "In build", count: count("In build") },
                    { label: "Planned", count: count("Planned") },
                  ]}
                />
                <div className="hub-cardgrid">
                  {CAMPAIGNS.map((c) => (
                    <Card key={c.name}>
                      <Stack gap="tight">
                        <CardHead
                          title={c.name}
                          sub={`${brandName(c.brand)} · ${c.window}`}
                          size="lg"
                          flush
                          end={<StatusBadge label={c.status.label} tone={c.status.tone} />}
                        />
                        <div className="hub-meter-cell">
                          <Meter pct={c.pacing} tone={brandMeterTone(c.pacing)} />
                          <span className="val">{c.pacing}%</span>
                        </div>
                        <p className="hub-cell-sub">{c.deliverables} deliverables live</p>
                      </Stack>
                    </Card>
                  ))}
                </div>
              </Stack>
            ),
          },
          {
            id: "creators",
            label: "Creators",
            content: (
              <EmptyState
                title="No creators shortlisted yet"
                note="Creators appear here once Campfire shortlists them for a campaign. Followers and engagement come from CreatorLab, refreshed weekly."
              />
            ),
          },
        ]}
      />
    </div>
  );
}
