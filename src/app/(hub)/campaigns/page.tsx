import { Suspense } from "react";
import { PageSkeleton, BrandBar, EmptyState, HeroHeader } from "@/components/hub/ui";
import { CampaignsBoard } from "@/components/hub/campaigns-board";
import { Segmented } from "@/components/hub/ui-client";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, CAMPAIGNS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/campaigns");

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Campaigns · FY27" title="Campaigns" />

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <Segmented
        align="end"
        options={[
          {
            id: "campaigns",
            label: "Campaigns",
            content: <CampaignsBoard items={CAMPAIGNS} />,
          },
          {
            id: "creators",
            label: "Creators",
            content: (
              <EmptyState
                title="No creators shortlisted yet"
                note="Creators appear here once Campfire shortlists them for a campaign. Followers and engagement come from CreatorLab, refreshed weekly."
              />
            ),
          },
        ]}
      />
    </div>
  );
}
