import { Suspense } from "react";
import { BrandBar, EmptyState, HeroHeader, StatusBadge } from "@/components/hub/ui";
import { Segmented } from "@/components/hub/ui-client";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, REPORTS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<p className="hub-muted">Loading…</p>}>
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
      <div className="hub-card hub-section-gap" style={{ gap: "var(--cf-space-3)" }}>
        <p className="hub-card-label" style={{ margin: 0 }}>Next report due</p>
        <p className="hub-figure" style={{ margin: 0, display: "flex", alignItems: "center", gap: "var(--cf-space-4)", flexWrap: "wrap" }}>
          Fri 15 Jan · 12:00
          <span className="hub-chip">14 working days left</span>
        </p>
        <p className="hub-subline" style={{ margin: 0 }}>The December 2026 monthly report, for all brands.</p>
        <p className="hub-cell-sub">Rule: 10th UK working day of the month, 12:00 UK time, skipping bank holidays. As of Thu 17 Dec, 10:22.</p>
      </div>

      <Segmented
        align="end"
        options={[
          {
            id: "delivered",
            label: "Delivered reports",
            content: (
              <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
                <div>
                  <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>Delivered reports</h2>
                  <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)" }}>
                    Newest first. Monthly reports cover every brand; campaign reports show under their brand.
                  </p>
                </div>
                <div className="hub-cardgrid">
                  {delivered.map((r, i) => (
                    <div key={`${r.period}-${r.brand}-${i}`} className="hub-card hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
                      <div className="hub-card-head" style={{ margin: 0 }}>
                        <div>
                          <p className="hub-cell-strong" style={{ margin: 0, fontSize: "16px" }}>{r.period}</p>
                          <p className="hub-subline" style={{ margin: "2px 0 0" }}>{r.brand}</p>
                        </div>
                        <StatusBadge label={r.delta} tone={r.deltaTone} />
                      </div>
                      <div className="hub-figrow" style={{ gridTemplateColumns: "1fr 1fr" }}>
                        <div>
                          <p className="hub-card-label" style={{ margin: 0 }}>Reach</p>
                          <p className="hub-figure-sm">{r.reach}</p>
                        </div>
                        <div>
                          <p className="hub-card-label" style={{ margin: 0 }}>Engagement</p>
                          <p className="hub-figure-sm">{r.engagement}</p>
                        </div>
                      </div>
                      <span className="hub-link">Open report →</span>
                    </div>
                  ))}
                </div>
                <p className="hub-cell-sub">
                  Source: Campfire Hub, as of Thu 17 Dec 10:22. Each download is recorded and comes through a link that works for 60 seconds; there are never public links.
                </p>
              </section>
            ),
          },
          {
            id: "live",
            label: "Live dashboards",
            content: (
              <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
                <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>Live dashboards</h2>
                <EmptyState
                  title="Live dashboards open in Spark"
                  note="Always-on performance from CreatorLab. Figures refresh through the day; the monthly report is the signed-off snapshot."
                />
              </section>
            ),
          },
        ]}
      />
    </div>
  );
}
