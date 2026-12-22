import { Suspense } from "react";
import { Clapperboard } from "lucide-react";
import { Card, PageHeader, PageSkeleton } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";

export default function HookBookPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/hook-book");

  return (
    <div className="hub-section-gap">
      <PageHeader
        title="Hook Book"
        subtitle="The hooks working right now on the top TikTok Shop videos, grouped by type, so brands and their affiliates can see what to copy."
      />
      <Card>
        <div className="hub-coming">
          <span className="hub-coming-icon" aria-hidden="true">
            <Clapperboard size={22} strokeWidth={1.6} />
          </span>
          <div>
            <p className="hub-card-label">Coming soon</p>
            <p className="hub-subline">
              This space is reserved. We&apos;ll build it out once the brief lands.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
