import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { PageHeader, PageSkeleton } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BrandThemeStudio } from "./brand-theme-studio";

export default function BrandThemePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/clients/theme");

  return (
    <div className="hub-section-gap">
      <Link href="/clients" className="hub-backlink">
        <ChevronLeft size={15} strokeWidth={1.8} /> Clients
      </Link>
      <PageHeader
        title="Brand theme"
        subtitle="Pick a client's accent and preview their hub live. Every pairing shows its WCAG contrast, so the choice is accessible before it ships."
      />
      <BrandThemeStudio />
    </div>
  );
}
