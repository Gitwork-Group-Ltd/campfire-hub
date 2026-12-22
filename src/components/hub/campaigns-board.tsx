"use client";

import { useMemo, useState } from "react";
import { Card, CardHead, EmptyState, Meter, Stack, StatusBadge, brandMeterTone } from "./ui";
import { BrandFilter, type ChipOption } from "./ui-client";
import { brandName, type Campaign } from "@/lib/demo/data";

/**
 * The campaigns grid with a working status filter. The page stays a server
 * component and hands the campaigns down; this holds the filter state.
 */
export function CampaignsBoard({ items }: { items: Campaign[] }) {
  const [active, setActive] = useState("all");

  const shown = useMemo(
    () => (active === "all" ? items : items.filter((c) => c.status.label === active)),
    [active, items],
  );

  // One chip per status actually present, plus "Everyone".
  const labels = [...new Set(items.map((c) => c.status.label))];
  const options: ChipOption[] = [
    { value: "all", label: "Everyone", count: items.length },
    ...labels.map((l) => ({ value: l, label: l, count: items.filter((c) => c.status.label === l).length })),
  ];

  return (
    <Stack gap="tight">
      <BrandFilter options={options} active={active} onChange={setActive} label="Filter campaigns by status" />

      {shown.length === 0 ? (
        <EmptyState title="Nothing here" note="No campaigns match this filter right now." />
      ) : (
        <div className="hub-cardgrid">
          {shown.map((c) => (
            <Card key={c.name}>
              <Stack gap="tight">
                <CardHead
                  title={c.name}
                  sub={`${brandName(c.brand)} · ${c.window}`}
                  size="lg"
                  flush
                  end={<StatusBadge label={c.status.label} tone={c.status.tone} />}
                />
                <div className="hub-meter-cell">
                  <Meter pct={c.pacing} tone={brandMeterTone(c.pacing)} />
                  <span className="val">{c.pacing}%</span>
                </div>
                <p className="hub-cell-sub">{c.deliverables} deliverables live</p>
              </Stack>
            </Card>
          ))}
        </div>
      )}
    </Stack>
  );
}
