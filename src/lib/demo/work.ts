/**
 * The Work list's status filter, kept apart from the component so the bucket
 * definitions live in one place and can be tested. The buckets mix status label
 * and tone, which is easy to get subtly wrong, so this is the single source of
 * truth: both the filtering and the chip counts go through matchesWorkFilter.
 */
import type { Deliverable } from "./data";

export type WorkChip = { value: string; label: string; count: number };

const CHIP_LABELS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "overdue", label: "Overdue" },
  { value: "review", label: "In review" },
  { value: "ontrack", label: "On track" },
  { value: "delivered", label: "Delivered" },
];

/** Does a deliverable belong in the given filter bucket? Unknown filter = all. */
export function matchesWorkFilter(d: Deliverable, filter: string): boolean {
  switch (filter) {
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
}

export function filterWork(items: Deliverable[], filter: string): Deliverable[] {
  return items.filter((d) => matchesWorkFilter(d, filter));
}

/** Chips with counts, keeping "all" plus any bucket that has at least one item. */
export function workFilterChips(items: Deliverable[]): WorkChip[] {
  return CHIP_LABELS.map((o) => ({
    ...o,
    count: items.filter((d) => matchesWorkFilter(d, o.value)).length,
  })).filter((o) => o.value === "all" || o.count > 0);
}
