import { describe, expect, it } from "vitest";
import { filterWork, matchesWorkFilter, workFilterChips } from "./work";
import type { Deliverable } from "./data";

const deliv = (id: string, label: string, tone: Deliverable["status"]["tone"]): Deliverable => ({
  id,
  title: id,
  brand: "wella",
  owner: "x",
  channel: "Instagram",
  stage: "Edit",
  due: "Mon 1 Dec",
  status: { label, tone },
});

// A spread of statuses: one overdue, two in review, three on track, one delivered.
const items: Deliverable[] = [
  deliv("a", "Blocked", "bad"),
  deliv("b", "In review", "warn"),
  deliv("c", "In review", "warn"),
  deliv("d", "On track", "ok"),
  deliv("e", "On track", "ok"),
  deliv("f", "On track", "ok"),
  deliv("g", "Delivered", "accent"),
];

describe("matchesWorkFilter", () => {
  it("buckets by tone or label as each case needs", () => {
    expect(matchesWorkFilter(items[0], "overdue")).toBe(true); // bad tone
    expect(matchesWorkFilter(items[1], "review")).toBe(true); // "In review"
    expect(matchesWorkFilter(items[3], "ontrack")).toBe(true); // "On track"
    expect(matchesWorkFilter(items[6], "delivered")).toBe(true); // accent tone
  });

  it("does not match the wrong bucket", () => {
    expect(matchesWorkFilter(items[3], "overdue")).toBe(false);
    expect(matchesWorkFilter(items[0], "delivered")).toBe(false);
    expect(matchesWorkFilter(items[1], "ontrack")).toBe(false);
  });

  it("treats 'all' and any unknown value as everything", () => {
    expect(matchesWorkFilter(items[0], "all")).toBe(true);
    expect(matchesWorkFilter(items[0], "nonsense")).toBe(true);
  });
});

describe("filterWork", () => {
  it("returns the matching subset", () => {
    expect(filterWork(items, "review").map((d) => d.id)).toEqual(["b", "c"]);
    expect(filterWork(items, "ontrack")).toHaveLength(3);
    expect(filterWork(items, "overdue")).toHaveLength(1);
  });

  it("returns everything for 'all'", () => {
    expect(filterWork(items, "all")).toHaveLength(items.length);
  });
});

describe("workFilterChips", () => {
  it("counts each bucket, with the filter and the count in step", () => {
    const chips = workFilterChips(items);
    const count = (v: string) => chips.find((c) => c.value === v)?.count;
    expect(count("all")).toBe(7);
    expect(count("overdue")).toBe(1);
    expect(count("review")).toBe(2);
    expect(count("ontrack")).toBe(3);
    expect(count("delivered")).toBe(1);
  });

  it("drops a bucket with no items but always keeps 'all'", () => {
    const noneDelivered = items.filter((d) => d.status.tone !== "accent");
    const chips = workFilterChips(noneDelivered);
    expect(chips.map((c) => c.value)).not.toContain("delivered");
    expect(chips[0].value).toBe("all");
  });

  it("keeps only 'all' when there is nothing to show", () => {
    expect(workFilterChips([]).map((c) => c.value)).toEqual(["all"]);
  });
});
