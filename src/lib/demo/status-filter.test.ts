import { describe, expect, it } from "vitest";
import { filterByStatus, statusChips, type StatusItem } from "./status-filter";

const item = (label: string): StatusItem => ({ status: { label } });

const items: StatusItem[] = [
  item("Live"),
  item("Live"),
  item("In build"),
  item("Live"),
  item("Done"),
];

describe("statusChips", () => {
  it("leads with an 'all' chip holding the given label and the total", () => {
    const chips = statusChips(items, "Everyone");
    expect(chips[0]).toEqual({ value: "all", label: "Everyone", count: 5 });
  });

  it("adds one chip per status present, in first-seen order, with counts", () => {
    const chips = statusChips(items, "All");
    expect(chips.map((c) => c.value)).toEqual(["all", "Live", "In build", "Done"]);
    expect(chips.find((c) => c.value === "Live")?.count).toBe(3);
    expect(chips.find((c) => c.value === "In build")?.count).toBe(1);
    expect(chips.find((c) => c.value === "Done")?.count).toBe(1);
  });

  it("does not invent a chip for a status with no items", () => {
    const chips = statusChips(items, "All");
    expect(chips.map((c) => c.value)).not.toContain("Blocked");
  });

  it("returns just the 'all' chip for an empty list", () => {
    expect(statusChips([], "All")).toEqual([{ value: "all", label: "All", count: 0 }]);
  });
});

describe("filterByStatus", () => {
  it("returns everything for 'all'", () => {
    expect(filterByStatus(items, "all")).toHaveLength(5);
  });

  it("returns only the matching status", () => {
    expect(filterByStatus(items, "Live")).toHaveLength(3);
    expect(filterByStatus(items, "Done")).toHaveLength(1);
  });

  it("returns nothing for a status that is not present", () => {
    expect(filterByStatus(items, "Blocked")).toHaveLength(0);
  });
});
