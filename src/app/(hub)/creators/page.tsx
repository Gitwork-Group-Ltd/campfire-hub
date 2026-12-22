import { Suspense } from "react";
import { HeroHeader, PageSkeleton, StatTile, StatTiles } from "@/components/hub/ui";
import { CreatorsBoard, type BoardCreator } from "@/components/hub/creators-board";
import type { ChipOption } from "@/components/hub/ui-client";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, CREATORS, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/creators");

  const creators: BoardCreator[] = CREATORS.map((c) => ({
    ...c,
    brandLabel: brandName(c.brand),
  }));

  const active = creators.filter((c) => c.status.label === "Active").length;
  const posts = creators.reduce((sum, c) => sum + c.posts, 0);

  // Only brands that actually have a creator get a chip.
  const brands: ChipOption[] = [
    { value: "all", label: "All brands", count: creators.length },
    ...BRANDS.map((b) => ({
      value: b.id,
      label: b.name,
      count: creators.filter((c) => c.brand === b.id).length,
    })).filter((b) => b.count > 0),
  ];

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Creators · FY27" title="Creators" />

      <StatTiles>
        <StatTile label="Creators" value={String(creators.length)} note="Across your brands" />
        <StatTile label="Active this month" value={String(active)} note="Posting now" tone="ok" />
        <StatTile label="Content pieces" value={String(posts)} note="Produced to date" />
        <StatTile label="Reactive" value={String(creators.filter((c) => c.status.label === "Reactive").length)} note="On standby" />
      </StatTiles>

      <CreatorsBoard creators={creators} brands={brands} />
    </div>
  );
}
