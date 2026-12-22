import type { Access } from "@/lib/auth/access";
import { FeatureTile, FeatureTileGrid, SectionHeader, Stack, StatCard } from "@/components/hub/ui";
import { clientConfigFor, labelForFeature } from "@/lib/clients/config";
import { FEATURE_ICONS } from "@/lib/clients/feature-icons";
import { FEATURES } from "@/lib/clients/features";

/**
 * The client Home. A client sees only their own brand's world: what is waiting
 * on them, what has shipped, how it performed. Demo figures for now. A client
 * never sees staff capacity, other brands, or anything outside their account:
 * that is enforced by the guard and by row-level security, not by this layout.
 *
 * The "jump back in" grid is built from the client's own enabled features, with
 * their own labels, so it stays visual and in step with what the sidebar offers.
 */
export function HomeClient({ access }: { access: Access }) {
  const firstName = (access.fullName ?? "").split(" ")[0] || "there";
  const config = clientConfigFor(access);

  // Every enabled product that has a page, minus Home itself. Labels are the
  // client's own (e.g. Wella's "My Tasks" for Work).
  const tiles = config.features.flatMap((key) => {
    if (key === "home") return [];
    const href = FEATURES[key].routes[0];
    if (!href) return [];
    return [{ key, href, label: labelForFeature(config, key), icon: FEATURE_ICONS[key] }];
  });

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

      {tiles.length > 0 ? (
        <Stack gap="snug">
          <SectionHeader title="Your workspace" subtitle="Jump back into what Campfire runs for you." />
          <FeatureTileGrid>
            {tiles.map((tile) => (
              <FeatureTile key={tile.key} href={tile.href} label={tile.label} icon={tile.icon} />
            ))}
          </FeatureTileGrid>
        </Stack>
      ) : null}
    </div>
  );
}
