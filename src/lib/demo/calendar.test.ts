import { describe, expect, it } from "vitest";
import { facetPosts, monthCells, type FacetChip } from "./calendar";
import type { Post } from "./data";

const post = (brand: string, platform: string, day: number): Post => ({
  day,
  time: "09:00",
  brand,
  platform,
  caption: "x",
  status: { label: "On track", tone: "ok" },
});

const chip = (chips: FacetChip[], value: string) => {
  const found = chips.find((c) => c.value === value);
  if (!found) throw new Error(`no chip for ${value}`);
  return found;
};

describe("monthCells", () => {
  it("fills whole Monday-first weeks", () => {
    const cells = monthCells(2026, 11); // December 2026
    expect(cells.length % 7).toBe(0);
    expect(cells.filter((c) => c !== null)).toHaveLength(31);
  });

  it("offsets the 1st to the right weekday", () => {
    // 1 Jan 2026 is a Thursday, so a Monday-first grid has three lead blanks.
    const jan = monthCells(2026, 0);
    expect(jan.slice(0, 3)).toEqual([null, null, null]);
    expect(jan[3]).toBe(1);
    expect(jan.filter((c) => c !== null)).toHaveLength(31);

    // 1 Dec 2026 is a Tuesday: one lead blank.
    const dec = monthCells(2026, 11);
    expect(dec[0]).toBeNull();
    expect(dec[1]).toBe(1);
  });

  it("handles February in a non-leap year", () => {
    const feb = monthCells(2026, 1);
    expect(feb.filter((c) => c !== null)).toHaveLength(28);
  });

  it("keeps the days in order with no gaps", () => {
    const days = monthCells(2026, 11).filter((c): c is number => c !== null);
    expect(days).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
  });
});

describe("facetPosts", () => {
  const posts: Post[] = [
    post("wella", "Instagram", 1),
    post("wella", "TikTok", 2),
    post("wella", "Instagram", 3),
    post("harbour", "Instagram", 4),
    post("harbour", "TikTok", 5),
    post("ode", "YouTube", 6),
  ];

  it("with no filter, counts every post per brand and channel", () => {
    const { shown, brands, channels } = facetPosts(posts, "all", "all");
    expect(shown).toHaveLength(6);
    expect(chip(brands, "all").count).toBe(6);
    expect(chip(brands, "wella").count).toBe(3);
    expect(chip(brands, "harbour").count).toBe(2);
    expect(chip(brands, "ode").count).toBe(1);
    expect(chip(channels, "all").count).toBe(6);
    expect(chip(channels, "Instagram").count).toBe(3);
    expect(chip(channels, "TikTok").count).toBe(2);
    expect(chip(channels, "YouTube").count).toBe(1);
  });

  it("labels brand chips through brandName", () => {
    const { brands } = facetPosts(posts, "all", "all");
    expect(chip(brands, "wella").label).toBe("Wella Professionals");
  });

  it("shows only the chosen brand, and reprices the channel chips to it", () => {
    const { shown, channels } = facetPosts(posts, "wella", "all");
    expect(shown).toHaveLength(3);
    // Channel counts now reflect Wella alone: it has no YouTube.
    expect(chip(channels, "all").count).toBe(3);
    expect(chip(channels, "Instagram").count).toBe(2);
    expect(chip(channels, "TikTok").count).toBe(1);
    expect(chip(channels, "YouTube").count).toBe(0);
  });

  it("crosses both filters: counts reflect the other axis", () => {
    const { shown, brands, channels } = facetPosts(posts, "wella", "Instagram");
    expect(shown).toHaveLength(2);
    // Brand chips reflect the Instagram channel; channel chips reflect Wella.
    expect(chip(brands, "all").count).toBe(3); // Instagram posts
    expect(chip(brands, "wella").count).toBe(2);
    expect(chip(brands, "harbour").count).toBe(1);
    expect(chip(brands, "ode").count).toBe(0);
    expect(chip(channels, "all").count).toBe(3); // Wella posts
    expect(chip(channels, "YouTube").count).toBe(0);
  });

  it("only lists brands and channels that have a post", () => {
    const { brands, channels } = facetPosts(posts, "all", "all");
    // "all" plus the three brands and three channels actually present.
    expect(brands.map((c) => c.value)).toEqual(["all", "wella", "harbour", "ode"]);
    expect(channels.map((c) => c.value)).toEqual(["all", "Instagram", "TikTok", "YouTube"]);
  });
});
