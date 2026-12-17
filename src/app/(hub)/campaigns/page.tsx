import { Suspense } from "react";
import { BrandBar, EmptyState, FilterChips, HeroHeader, Meter, StatusBadge, brandMeterTone } from "@/components/hub/ui";
import { Segmented } from "@/components/hub/ui-client";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, CAMPAIGNS, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<p className="hub-muted">Loading…</p>}>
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
              <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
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
                    <div key={c.name} className="hub-card hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
                      <div className="hub-card-head" style={{ margin: 0 }}>
                        <div>
                          <p className="hub-cell-strong" style={{ margin: 0, fontSize: "16px" }}>{c.name}</p>
                          <p className="hub-subline" style={{ margin: "2px 0 0" }}>{brandName(c.brand)} · {c.window}</p>
                        </div>
                        <StatusBadge label={c.status.label} tone={c.status.tone} />
                      </div>
                      <div className="hub-meter-cell" style={{ minWidth: 0 }}>
                        <Meter pct={c.pacing} tone={brandMeterTone(c.pacing)} />
                        <span className="val">{c.pacing}%</span>
                      </div>
                      <p className="hub-cell-sub">{c.deliverables} deliverables live</p>
                    </div>
                  ))}
                </div>
              </section>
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
