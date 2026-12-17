import Link from "next/link";
import type { Access } from "@/lib/auth/access";

/**
 * The staff Home dashboard. A shaped, navigable foundation using made-up demo
 * figures and invented brand names (never a real client's, per CLAUDE.md). The
 * devs wire these panels to real sources (Scoro, CreatorLab) later; the layout,
 * theme and access are already in place.
 */

// Invented demo brands. Not real companies.
const BRANDS = ["Lumen Beauty", "Harbour & Hale", "Vera Wilde", "Field Day", "Nórr", "Ode Studio"];

const WORKING_DAYS_TOTAL = 17;
const WORKING_DAYS_GONE = 11;

export function HomeStaff({ access }: { access: Access }) {
  const firstName = (access.fullName ?? "").split(" ")[0] || "there";

  return (
    <div className="hub-section-gap">
      <div>
        <span className="hub-breadcrumb">HOME · FY27 · DECEMBER</span>

        <div className="hub-grid hub-grid-hero">
          <div>
            <p className="hub-greeting">Good afternoon, {firstName}</p>
            <h1 className="hub-hero">
              December is <span className="accent">64% delivered</span>
            </h1>
            <p className="hub-subline">All brands · Demo data</p>
            <p style={{ marginTop: "var(--cf-space-5)" }}>
              <Link href="/accounts" className="hub-btn-ghost">
                Open a client account →
              </Link>
            </p>
          </div>

          <div className="hub-card">
            <div className="hub-row" style={{ justifyContent: "space-between" }}>
              <p className="hub-card-label" style={{ margin: 0 }}>
                December working days
              </p>
              <span className="hub-muted" style={{ fontSize: "12px", fontWeight: 600 }}>
                6 left
              </span>
            </div>
            <div className="hub-days" aria-hidden="true">
              {Array.from({ length: WORKING_DAYS_TOTAL }).map((_, i) => (
                <span key={i} className={`hub-day${i < WORKING_DAYS_GONE ? " is-done" : ""}`} />
              ))}
            </div>
            <p className="hub-subline">
              <strong style={{ color: "var(--cf-on-dark)" }}>11 of 17</strong> gone · Last confirmed
              timesheets: Tue 15 Dec
            </p>
          </div>
        </div>
      </div>

      <div className="hub-pills">
        <span className="hub-pill is-active">All brands</span>
        {BRANDS.map((brand) => (
          <span key={brand} className="hub-pill">
            <span className="hub-dot" aria-hidden="true" />
            {brand}
          </span>
        ))}
      </div>

      <div className="hub-grid hub-grid-3">
        <div className="hub-card">
          <p className="hub-card-label">Needs your attention</p>
          <p className="hub-figure">2</p>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-3)" }}>
            2 deliverables due. <Link href="/work" className="hub-link">See the list</Link>
          </p>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-4)" }}>
            Source: Campfire Hub · demo data
          </p>
        </div>

        <div className="hub-card">
          <p className="hub-card-label">Team days this month</p>
          <p className="hub-figure">
            64<span className="unit">%</span>
          </p>
          <p className="hub-subline" style={{ margin: "var(--cf-space-3) 0 var(--cf-space-4)" }}>
            28.1 of 44.1 days sold · confirmed for 7 of 13 people
          </p>
          <div className="hub-bar" aria-hidden="true">
            <span style={{ width: "64%" }} />
          </div>
        </div>

        <div className="hub-card">
          <p className="hub-card-label">Next report due</p>
          <p className="hub-figure" style={{ fontSize: "40px" }}>
            Fri 15 Jan
          </p>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-3)" }}>
            December report, by 12:00 UK time
          </p>
          <p style={{ marginTop: "var(--cf-space-4)" }}>
            <span className="hub-chip">15 working days left</span>
          </p>
        </div>
      </div>

      <div className="hub-card">
        <div className="hub-row" style={{ justifyContent: "space-between" }}>
          <div className="hub-row">
            <span className="section-title" style={{ margin: 0, color: "var(--cf-on-dark)" }}>
              Needs you
            </span>
            <span className="hub-chip">2</span>
          </div>
          <span className="hub-muted">Soonest due Thu 18 Dec</span>
        </div>
      </div>
    </div>
  );
}
