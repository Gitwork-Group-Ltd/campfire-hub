import type { Access } from "@/lib/auth/access";

/**
 * The client Home. A client sees only their own brand's world: what is waiting
 * on them, what has shipped, how it performed. Demo figures for now. A client
 * never sees staff capacity, other brands, or anything outside their account:
 * that is enforced by the guard and by row-level security, not by this layout.
 */
export function HomeClient({ access }: { access: Access }) {
  const firstName = (access.fullName ?? "").split(" ")[0] || "there";

  return (
    <div className="hub-section-gap">
      <div>
        <span className="hub-breadcrumb">HOME · DECEMBER</span>
        <p className="hub-greeting">Good afternoon, {firstName}</p>
        <h1 className="hub-hero">
          <span className="accent">3</span> things are waiting on you
        </h1>
        <p className="hub-subline">Wed 16 Dec 2026 · Demo data</p>
      </div>

      <div className="hub-grid hub-grid-3">
        <div className="hub-card">
          <p className="hub-card-label">Approvals waiting</p>
          <p className="hub-figure">3</p>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-3)" }}>
            Soonest due Thu 18 Dec. <span className="hub-link">Review</span>
          </p>
        </div>

        <div className="hub-card">
          <p className="hub-card-label">Delivered this month</p>
          <p className="hub-figure">
            12<span className="unit"> / 18</span>
          </p>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-3)" }}>
            6 still in progress across the retainer
          </p>
        </div>

        <div className="hub-card">
          <p className="hub-card-label">Next report</p>
          <p className="hub-figure" style={{ fontSize: "40px" }}>
            Fri 15 Jan
          </p>
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-3)" }}>
            Your December performance report
          </p>
        </div>
      </div>
    </div>
  );
}
