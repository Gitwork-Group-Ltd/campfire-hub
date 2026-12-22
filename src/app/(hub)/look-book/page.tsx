import { Suspense } from "react";
import { Images } from "lucide-react";
import { Card, PageHeader, PageSkeleton } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";

export default function LookBookPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/look-book");

  return (
    <div className="hub-section-gap">
      <PageHeader
        title="Look book"
        subtitle="A curated board of the creative we've made for each client: the posts, stills and films, in one place to browse and share."
      />
      <Card>
        <div className="hub-coming">
          <span className="hub-coming-icon" aria-hidden="true">
            <Images size={22} strokeWidth={1.6} />
          </span>
          <div>
            <p className="hub-card-label">Coming soon</p>
            <p className="hub-subline">
              This space is reserved. We&apos;ll build it out once the format is agreed.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
