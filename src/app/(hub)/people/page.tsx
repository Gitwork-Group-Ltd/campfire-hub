import { Suspense } from "react";
import { PageSkeleton, Card, HeroHeader, InfoBanner, Rows, RowItem, SectionHeader, Stack, StatusBadge } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, PEOPLE, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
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
        <Card key={g.brand}>
          <Stack gap="tight">
            <SectionHeader
              title={
                <>
                  {brandName(g.brand)} <span className="hub-muted">({g.people.length})</span>
                </>
              }
            />
            <Rows>
              {g.people.map((p) => (
                <RowItem
                  key={p.name}
                  title={p.name}
                  sub={p.role}
                  end={
                    <>
                      <StatusBadge label={p.access.label} tone={p.access.tone} />
                      <span className="hub-cell-sub">Last in {p.last}</span>
                    </>
                  }
                />
              ))}
            </Rows>
          </Stack>
        </Card>
      ))}
    </div>
  );
}
