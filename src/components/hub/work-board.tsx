"use client";

import { useMemo, useState } from "react";
import { EmptyState, RowItem, Rows, StatusBadge } from "./ui";
import { BrandFilter, type ChipOption } from "./ui-client";
import { brandName, type Deliverable } from "@/lib/demo/data";

/**
 * The Work list with a working status filter. Wella wanted to slice views rather
 * than scroll one long list; this makes the filter above the deliverables live.
 * Client-side for the filter state; the page hands the deliverables down.
 */
export function WorkBoard({ items }: { items: Deliverable[] }) {
  const [active, setActive] = useState("all");

  const shown = useMemo(
    () =>
      items.filter((d) => {
        switch (active) {
          case "overdue":
            return d.status.tone === "bad";
          case "review":
            return d.status.label === "In review";
          case "ontrack":
            return d.status.label === "On track";
          case "delivered":
            return d.status.tone === "accent";
          default:
            return true;
        }
      }),
    [active, items],
  );

  const count = (value: string) => {
    switch (value) {
      case "overdue":
        return items.filter((d) => d.status.tone === "bad").length;
      case "review":
        return items.filter((d) => d.status.label === "In review").length;
      case "ontrack":
        return items.filter((d) => d.status.label === "On track").length;
      case "delivered":
        return items.filter((d) => d.status.tone === "accent").length;
      default:
        return items.length;
    }
  };

  // Keep a chip only when it would show something.
  const options: ChipOption[] = [
    { value: "all", label: "All" },
    { value: "overdue", label: "Overdue" },
    { value: "review", label: "In review" },
    { value: "ontrack", label: "On track" },
    { value: "delivered", label: "Delivered" },
  ]
    .map((o) => ({ ...o, count: count(o.value) }))
    .filter((o) => o.value === "all" || o.count > 0);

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
