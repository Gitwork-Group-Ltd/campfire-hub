import { Suspense } from "react";
import { HeroHeader, InfoBanner, StatusBadge } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, PEOPLE, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<p className="hub-muted">Loading…</p>}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/people");

  const byBrand = BRANDS.map((b) => ({
    brand: b.id,
    people: PEOPLE.filter((p) => p.brand === b.id),
  })).filter((g) => g.people.length > 0);

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Admin" title="People" />

      <InfoBanner>
        Only Campfire leads can give or remove access. These are the client-side contacts with a login. Ask your Campfire lead
        to add or remove someone.
      </InfoBanner>

      {byBrand.map((g) => (
        <section key={g.brand} className="hub-card hub-section-gap" style={{ gap: "var(--cf-space-4)" }}>
          <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
            {brandName(g.brand)} <span className="hub-muted">({g.people.length})</span>
          </h2>
          <div className="hub-rows">
            {g.people.map((p) => (
              <div key={p.name} className="hub-split-row">
                <div>
                  <p className="hub-cell-strong" style={{ margin: 0 }}>{p.name}</p>
                  <p className="hub-subline" style={{ margin: "2px 0 0" }}>{p.role}</p>
                </div>
                <div className="hub-row" style={{ gap: "var(--cf-space-4)", alignItems: "center" }}>
                  <StatusBadge label={p.access.label} tone={p.access.tone} />
                  <span className="hub-cell-sub">Last in {p.last}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
