import { describe, expect, it } from "vitest";
import {
  APPROVALS,
  BRANDS,
  brandName,
  CAMPAIGNS,
  COMMUNITY_FLAGS,
  CREATORS,
  DELIVERABLES,
  INVOICES,
  PEOPLE,
  POSTS,
  REPORTS,
  SCOPE,
} from "./data";

// Brand is typed as a plain string, so TypeScript can't catch a mistyped id. A
// wrong id renders the raw string in the UI instead of the brand name. These
// datasets reference brands by id, so every one must resolve.
const byId: Record<string, { brand: string }[]> = {
  DELIVERABLES,
  CAMPAIGNS,
  POSTS,
  COMMUNITY_FLAGS,
  CREATORS,
  SCOPE,
  PEOPLE,
  INVOICES,
  APPROVALS,
};

const BRAND_IDS = new Set(BRANDS.map((b) => b.id));
const BRAND_NAMES = new Set(BRANDS.map((b) => b.name));

describe("demo brand references", () => {
  for (const [name, rows] of Object.entries(byId)) {
    it(`${name} references only real brand ids`, () => {
      const unknown = [...new Set(rows.map((r) => r.brand))].filter((b) => !BRAND_IDS.has(b));
      expect(unknown).toEqual([]);
    });
  }

  // Reports are the exception: they scope by display label, not id, and can span
  // every brand. Kept honest here so the two conventions don't quietly drift.
  it("REPORTS scopes to a real brand name or 'All brands'", () => {
    const unknown = [...new Set(REPORTS.map((r) => r.brand))].filter(
      (b) => b !== "All brands" && !BRAND_NAMES.has(b),
    );
    expect(unknown).toEqual([]);
  });
});

describe("brand table", () => {
  it("has unique ids", () => {
    expect(BRAND_IDS.size).toBe(BRANDS.length);
  });

  it("resolves every id to its name through brandName", () => {
    for (const b of BRANDS) {
      expect(brandName(b.id)).toBe(b.name);
    }
  });

  it("falls back to the id for an unknown brand", () => {
    expect(brandName("not-a-brand")).toBe("not-a-brand");
  });
});
