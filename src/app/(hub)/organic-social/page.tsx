import { Suspense } from "react";
import { PageSkeleton, BrandBar, Button, HeroHeader, StatusBadge } from "@/components/hub/ui";
import { SocialCalendar } from "@/components/hub/social-calendar";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, CALENDAR_MONTH, CALENDAR_YEAR, POSTS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/organic-social");

  return (
    <div className="hub-section-gap">
      <HeroHeader
        eyebrow="Organic social · FY27"
        title="Organic social"
        actions={<Button variant="solid" size="sm">Schedule post</Button>}
      />

      <p className="hub-note">
        The content calendar across every brand: what&apos;s scheduled, what&apos;s
        drafted, and what&apos;s waiting on a client. Filter it by channel to see one
        feed at a time.
      </p>

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <SocialCalendar posts={POSTS} year={CALENDAR_YEAR} month={CALENDAR_MONTH} today={17} />

      <div className="hub-cal-legend">
        <StatusBadge label="Published" tone="accent" />
        <StatusBadge label="Approved" tone="ok" />
        <StatusBadge label="Needs approval" tone="warn" />
        <StatusBadge label="Scheduled / draft" tone="neutral" />
      </div>
    </div>
  );
}

