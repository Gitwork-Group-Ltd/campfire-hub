import type { Access } from "@/lib/auth/access";
import { navFor } from "@/lib/auth/nav";
import {
  Card,
  CardHead,
  FeatureTile,
  FeatureTileGrid,
  Meter,
  SectionHeader,
  Stack,
  StatCard,
  StatusBadge,
  brandMeterTone,
} from "@/components/hub/ui";
import { FEATURE_ICONS } from "@/lib/clients/feature-icons";
import { featureForRoute } from "@/lib/clients/features";
import { CAMPAIGNS, brandName } from "@/lib/demo/data";

/**
 * The client Home. A client sees only their own brand's world: what is waiting
 * on them, what has shipped, how it performed. Demo figures for now. A client
 * never sees staff capacity, other brands, or anything outside their account:
 * that is enforced by the guard and by row-level security, not by this layout.
 *
 * The "jump back in" grid is built from the same list as the sidebar, so it can
 * never offer a page the viewer would be refused, and it carries the client's
 * own labels (e.g. Wella's "My Tasks" for Work).
 */
export function HomeClient({ access }: { access: Access }) {
  const firstName = (access.fullName ?? "").split(" ")[0] || "there";

  // The products this viewer can actually open, minus Home and anything not yet
  // live. navFor already applies both the permission and the feature check, so
  // the grid stays in lockstep with the sidebar.
  const tiles = navFor({ signedIn: true, access }).flatMap((item) => {
    if (item.href === "/" || item.soon) return [];
    const feature = featureForRoute(item.href);
    if (!feature) return [];
    return [{ href: item.href, label: item.label, icon: FEATURE_ICONS[feature] }];
  });

  // A topline view of the campaigns in flight, so Home answers "where are we?"
  // at a glance (a Wella ask, H05). Live and in-build first, three at most.
  const inFlight = CAMPAIGNS.filter((c) => c.status.tone === "ok" || c.status.tone === "warn").slice(0, 3);

  return (
    <div className="hub-section-gap">
      <div>
        <span className="hub-breadcrumb">HOME · DECEMBER</span>
        <p className="hub-greeting">Good afternoon, {firstName}</p>
        <h1 className="hub-hero">
          <span className="accent">3</span> things are waiting on you
        </h1>
        <p className="hub-subline">Wed 16 Dec 2026 · Demo data</p>
      </div>

      <div className="hub-grid hub-grid-3">
        <StatCard
          label="Approvals waiting"
          value="3"
          foot={
            <p className="hub-subline">
              Soonest due Thu 18 Dec. <span className="hub-link">Review</span>
            </p>
          }
        />

        <StatCard
          label="Delivered this month"
          value="12"
          unit=" / 18"
          foot={<p className="hub-subline">6 still in progress across the retainer</p>}
        />

        <StatCard
          label="Next report"
          value="Fri 15 Jan"
          variant="date"
          foot={<p className="hub-subline">Your December performance report</p>}
        />
      </div>

      {inFlight.length > 0 ? (
        <Stack gap="snug">
          <SectionHeader title="Campaigns in flight" subtitle="Where your live campaigns are against plan." />
          <div className="hub-grid hub-grid-3">
            {inFlight.map((c) => (
              <Card key={c.name}>
                <Stack gap="tight">
                  <CardHead
                    title={c.name}
                    sub={`${brandName(c.brand)} · ${c.window}`}
                    flush
                    end={<StatusBadge label={c.status.label} tone={c.status.tone} />}
                  />
                  <Meter pct={c.pacing} tone={brandMeterTone(c.pacing)} />
                  <p className="hub-cell-sub">
                    {c.deliverables} delivered · {c.pacing}% of plan
                  </p>
                </Stack>
              </Card>
            ))}
          </div>
        </Stack>
      ) : null}

      {tiles.length > 0 ? (
        <Stack gap="snug">
          <SectionHeader title="Your workspace" subtitle="Jump back into what Campfire runs for you." />
          <FeatureTileGrid>
            {tiles.map((tile) => (
              <FeatureTile key={tile.href} href={tile.href} label={tile.label} icon={tile.icon} />
            ))}
          </FeatureTileGrid>
        </Stack>
      ) : null}
    </div>
  );
}
