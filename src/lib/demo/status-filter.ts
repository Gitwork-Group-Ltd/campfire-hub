/**
 * A status filter for any list whose items carry a status label: the "All" chip
 * plus one chip per status actually present, each with its count, and a matching
 * filter. Shared by the campaigns and community boards so they behave the same.
 */
export type StatusItem = { status: { label: string } };
export type StatusChip = { value: string; label: string; count: number };

export function statusChips<T extends StatusItem>(items: T[], allLabel: string): StatusChip[] {
  const labels = [...new Set(items.map((i) => i.status.label))];
  return [
    { value: "all", label: allLabel, count: items.length },
    ...labels.map((label) => ({
      value: label,
      label,
      count: items.filter((i) => i.status.label === label).length,
    })),
  ];
}

export function filterByStatus<T extends StatusItem>(items: T[], active: string): T[] {
  return active === "all" ? items : items.filter((i) => i.status.label === active);
}
