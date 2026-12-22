import { Suspense } from "react";
import { PageSkeleton, HeroHeader, InfoBanner } from "@/components/hub/ui";
import { PeopleBoard, type BoardPerson } from "@/components/hub/people-board";
import type { ChipOption } from "@/components/hub/ui-client";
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

  const people: BoardPerson[] = PEOPLE.map((p) => ({
    ...p,
    brandLabel: brandName(p.brand),
  }));

  // Only brands that actually have a contact with a login get a chip.
  const brands: ChipOption[] = [
    { value: "all", label: "All brands", count: people.length },
    ...BRANDS.map((b) => ({
      value: b.id,
      label: b.name,
      count: people.filter((p) => p.brand === b.id).length,
    })).filter((b) => b.count > 0),
  ];

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Admin" title="People" />

      <InfoBanner>
        Only Campfire leads can give or remove access. These are the client-side contacts with a login. Ask your Campfire lead
        to add or remove someone.
      </InfoBanner>

      <PeopleBoard people={people} brands={brands} />
    </div>
  );
}
