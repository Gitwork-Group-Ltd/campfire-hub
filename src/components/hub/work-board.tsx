"use client";

import { useMemo, useState } from "react";
import { EmptyState, RowItem, Rows, StatusBadge } from "./ui";
import { BrandFilter } from "./ui-client";
import { brandName, type Deliverable } from "@/lib/demo/data";
import { filterWork, workFilterChips } from "@/lib/demo/work";

/**
 * The Work list with a working status filter. Wella wanted to slice views rather
 * than scroll one long list; this makes the filter above the deliverables live.
 * Client-side for the filter state; the page hands the deliverables down.
 */
export function WorkBoard({ items }: { items: Deliverable[] }) {
  const [active, setActive] = useState("all");

  const shown = useMemo(() => filterWork(items, active), [active, items]);

  // Keep a chip only when it would show something; logic and tests live in
  // @/lib/demo/work.
  const options = useMemo(() => workFilterChips(items), [items]);

  return (
    <div className="hub-section-gap">
      <BrandFilter options={options} active={active} onChange={setActive} label="Filter work by status" />

      {shown.length === 0 ? (
        <EmptyState title="Nothing here" note="No deliverables match this filter right now." />
      ) : (
        <Rows>
          {shown.map((d, i) => (
            <RowItem
              key={d.id}
              index={String(i + 1).padStart(2, "0")}
              title={d.title}
              sub={`${brandName(d.brand)} · ${d.channel} · ${d.stage} · ${d.owner}`}
              end={
                <>
                  <span className="hub-cell-sub">{d.due}</span>
                  <StatusBadge label={d.status.label} tone={d.status.tone} />
                </>
              }
            />
          ))}
        </Rows>
      )}
    </div>
  );
}
