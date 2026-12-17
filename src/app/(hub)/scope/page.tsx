import { Suspense } from "react";
import {
  BrandBar,
  Figure,
  HeroHeader,
  Meter,
  StackedBar,
  StatusBadge,
  Timeline,
  type TimelineStep,
} from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, SCOPE, TEAM, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<p className="hub-muted">Loading…</p>}>
      <Section />
    </Suspense>
  );
}

const MONTHS: TimelineStep[] = [
  { label: "Jul 2026", state: "Live", tone: "accent" },
  { label: "Aug 2026", state: "Live", tone: "accent" },
  { label: "Sep 2026", state: "Live", tone: "accent" },
  { label: "Oct 2026", state: "Live", tone: "accent" },
  { label: "Nov 2026", state: "Live", tone: "accent" },
  { label: "Dec 2026", state: "Live", tone: "accent", active: true },
  { label: "Jan 2027", state: "Upcoming", tone: "neutral" },
  { label: "Feb 2027", state: "Upcoming", tone: "neutral" },
  { label: "Mar 2027", state: "Upcoming", tone: "neutral" },
  { label: "Apr 2027", state: "Upcoming", tone: "neutral" },
  { label: "May 2027", state: "Upcoming", tone: "neutral" },
  { label: "Jun 2027", state: "Upcoming", tone: "neutral" },
];

async function Section() {
  await requirePage("/scope");

  const sold = SCOPE.reduce((a, r) => a + r.sold, 0);
  const confirmed = SCOPE.reduce((a, r) => a + r.delivered, 0);
  const pending = Math.max(0, sold - confirmed);
  const pct = Math.round((confirmed / sold) * 100);

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Scope & delivery · FY27" title="Scope & delivery" />

      <p className="hub-note">
        Days sold against days confirmed this month. The quick read on whether we
        are on, under or over servicing, before it costs margin.
      </p>

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <Timeline steps={MONTHS} />

      {/* Lead card: the month at a glance */}
      <div className="hub-card hub-section-gap">
        <div className="hub-card-head" style={{ margin: 0 }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            Your team · December 2026
          </h2>
          <StatusBadge label="Live: this month so far" tone="accent" />
        </div>

        <div className="hub-figrow">
          <Figure label="Days sold" value={sold.toFixed(1)} unit="days" note="2.6 FTE" tone="neutral" />
          <Figure label="Confirmed" value={confirmed.toFixed(1)} unit="days" pct={pct} note="Scoro timesheets" tone="accent" />
          <Figure label="Logged, not confirmed yet" value={pending.toFixed(1)} unit="days" note="Awaiting sign-off" tone="warn" />
          <Figure label="Extra time" value="8.9" unit="days" note="Beyond days sold" tone="bad" />
        </div>

        <StackedBar
          segments={[
            { value: confirmed, tone: "accent", label: "Confirmed" },
            { value: pending, tone: "warn", label: "Logged, not confirmed yet" },
          ]}
          markerPct={63}
          caption="Confirmed to Thu 10 Dec for 7 of 13 people. Source: Scoro, confirmed timesheets against days sold in the quotes, as of Thu 17 Dec 05:02."
        />
      </div>

      {/* Time by role */}
      <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
        <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
          Time by person
        </h2>
        <div className="hub-rows">
          {TEAM.map((m) => {
            const p = Math.round((m.delivered / m.sold) * 100);
            const tone = p >= 70 ? "ok" : p >= 40 ? "warn" : "bad";
            return (
              <div key={m.name} className="hub-split-row">
                <div>
                  <p className="hub-cell-strong" style={{ margin: 0 }}>{m.name}</p>
                  <p className="hub-subline" style={{ margin: "2px 0 0" }}>{m.role}</p>
                </div>
                <div className="hub-meter-cell" style={{ minWidth: "220px", maxWidth: "260px", flex: 1 }}>
                  <Meter pct={p} tone={tone} />
                  <span className="val" style={{ width: "auto", whiteSpace: "nowrap" }}>
                    {m.delivered.toFixed(1)} / {m.sold} d
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* By brand */}
      <section className="hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
        <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
          By brand
        </h2>
        <div className="hub-rows">
          {SCOPE.map((r) => {
            const p = Math.round((r.delivered / r.sold) * 100);
            const tone = p >= 70 ? "ok" : p >= 40 ? "warn" : "bad";
            return (
              <div key={r.brand} className="hub-split-row">
                <div>
                  <p className="hub-cell-strong" style={{ margin: 0 }}>{brandName(r.brand)}</p>
                  <p className="hub-subline" style={{ margin: "2px 0 0" }}>{r.delivered.toFixed(1)} of {r.sold} days delivered</p>
                </div>
                <div className="hub-meter-cell" style={{ minWidth: "220px", maxWidth: "260px", flex: 1 }}>
                  <Meter pct={p} tone={tone} />
                  <span className="val">{p}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
