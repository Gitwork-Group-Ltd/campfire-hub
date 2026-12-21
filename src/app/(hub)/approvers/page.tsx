import { Suspense } from "react";
import { PageSkeleton, Card, CardLabel, HeroHeader, InfoBanner, Rows, RowItem, SectionHeader, Stack } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, PEOPLE, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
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
          <Card key={b.id}>
            <Stack gap="snug">
              <SectionHeader title={brandName(b.id)} />
              {GROUPS.map((g) => (
                <Stack key={g.heading} gap="xtight">
                  <CardLabel>{g.heading}</CardLabel>
                  <Rows>
                    {g.steps.map((s, i) => {
                      // The first content step uses the brand's named approver; others are unset in the demo.
                      const named = g.heading === "Content" && i === 0 ? approver : undefined;
                      return (
                        <RowItem
                          key={s.name}
                          title={s.name}
                          sub={s.detail}
                          end={
                            <>
                              <span className={named ? "hub-cell-sub" : "hub-approver-unset"}>
                                {named ?? "No approver named"} · No delegate
                              </span>
                              <span className="hub-link">Change</span>
                            </>
                          }
                        />
                      );
                    })}
                  </Rows>
                </Stack>
              ))}
            </Stack>
          </Card>
        );
      })}
    </div>
  );
}
