import { Suspense } from "react";
import { BrandBar, HeroHeader, InfoBanner, PersonCard, StatusBadge, initialsOf } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, TEAM } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<p className="hub-muted">Loading…</p>}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/team");

  return (
    <div className="hub-section-gap">
      <HeroHeader eyebrow="Team · FY27" title="Team" />

      <InfoBanner>
        Hours per named person aren&apos;t shared with clients. This is who&apos;s on the retainer team and what they cover. The
        team&apos;s time is in Scope &amp; delivery, by role.
      </InfoBanner>

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <div className="hub-cardgrid">
        {TEAM.map((m) => (
          <PersonCard
            key={m.name}
            initials={initialsOf(m.name)}
            name={m.name}
            role={m.role}
            badge={<StatusBadge label={m.confirmed ? "Confirmed" : "Pending"} tone={m.confirmed ? "ok" : "warn"} />}
            note={`${m.delivered.toFixed(1)} of ${m.sold} days this month`}
          />
        ))}
      </div>
    </div>
  );
}
