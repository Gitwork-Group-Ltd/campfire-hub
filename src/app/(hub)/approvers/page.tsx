import { Suspense } from "react";
import { HeroHeader, InfoBanner } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, PEOPLE, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<p className="hub-muted">Loading…</p>}>
      <Section />
    </Suspense>
  );
}

type Step = { name: string; detail: string };
type Group = { heading: string; steps: Step[] };

const GROUPS: Group[] = [
  { heading: "Content", steps: [{ name: "Content", detail: "Laydowns and creators' posts. Always decided in the hub." }] },
  {
    heading: "Campaigns, in order",
    steps: [
      { name: "GoGate", detail: "The go / no-go for a campaign." },
      { name: "Creator list", detail: "The creators we propose." },
      { name: "Brief", detail: "What creators are asked to make." },
    ],
  },
  {
    heading: "AI imagery, after content approval",
    steps: [
      { name: "AI imagery: brand SVP", detail: "Signs off first." },
      { name: "AI imagery: CMO", detail: "Signs off second." },
      { name: "AI imagery: Legal", detail: "Signs off last." },
    ],
  },
];

async function Section() {
  await requirePage("/approvers");

  const approverFor = (brandId: string) =>
    PEOPLE.find((p) => p.brand === brandId && p.access.label === "Approver")?.name;

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Admin" title="Approvers" />

      <InfoBanner>
        Who signs off what, per brand. An unnamed step falls back to the Campfire lead. Content is always decided in the hub.
      </InfoBanner>

      {BRANDS.map((b) => {
        const approver = approverFor(b.id);
        return (
          <section key={b.id} className="hub-card hub-section-gap" style={{ gap: "var(--cf-space-5)" }}>
            <h2 className="hub-page-title" style={{ margin: 0, fontSize: "20px" }}>
              {brandName(b.id)}
            </h2>
            {GROUPS.map((g) => (
              <div key={g.heading} className="hub-section-gap" style={{ gap: "var(--cf-space-3)" }}>
                <p className="hub-card-label" style={{ margin: 0 }}>{g.heading}</p>
                <div className="hub-rows">
                  {g.steps.map((s, i) => {
                    // The first content step uses the brand's named approver; others are unset in the demo.
                    const named = g.heading === "Content" && i === 0 ? approver : undefined;
                    return (
                      <div key={s.name} className="hub-split-row">
                        <div>
                          <p className="hub-cell-strong" style={{ margin: 0 }}>{s.name}</p>
                          <p className="hub-subline" style={{ margin: "2px 0 0" }}>{s.detail}</p>
                        </div>
                        <div className="hub-row" style={{ gap: "var(--cf-space-4)", alignItems: "center" }}>
                          <span className={named ? "hub-cell-sub" : "hub-approver-unset"}>
                            {named ?? "No approver named"} · No delegate
                          </span>
                          <span className="hub-link">Change</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
