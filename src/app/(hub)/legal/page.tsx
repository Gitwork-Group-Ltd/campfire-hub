import { Suspense } from "react";
import { PageHeader, PageSkeleton } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { listLegalDocuments } from "@/lib/legal/documents";
import { LegalManager } from "./legal-manager";

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/legal");
  const documents = await listLegalDocuments();

  return (
    <div className="hub-section-gap">
      <PageHeader
        title="Legal"
        subtitle="Draft, edit and publish the platform's legal documents. Published documents appear on their public page; drafts stay internal."
      />
      <p className="hub-note">
        These start as drafts with placeholder text. Edit each, then publish when it has been reviewed and signed off.
        Publishing puts it on its public page at /legal/&lt;name&gt;.
      </p>
      <LegalManager documents={documents} />
    </div>
  );
}
