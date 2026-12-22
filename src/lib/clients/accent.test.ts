import { describe, expect, it } from "vitest";
import { accentTheme } from "./accent";

/** WCAG contrast ratio, duplicated here so the test is independent of the lib. */
function contrast(a: string, b: string): number {
  const p = (h: string) => {
    const n = parseInt(h.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const lum = (rgb: number[]) =>
    rgb
      .map((c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      })
      .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
  const la = lum(p(a));
  const lb = lum(p(b));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

describe("accentTheme", () => {
  it("rejects a malformed hex", () => {
    expect(accentTheme("not-a-colour")).toBeNull();
    expect(accentTheme("#12")).toBeNull();
  });

  it("keeps a strong dark accent and puts white text on its fills", () => {
    const t = accentTheme("#BB0C2F")!;
    expect(t["--cf-orange"]).toBe("#BB0C2F");
    expect(t["--cf-on-accent"]).toBe("#FFFFFF");
    // Links/figures on the light background stay AA-legible.
    expect(contrast(t["--cf-orange-text"], "#F6F3F0")).toBeGreaterThanOrEqual(4.5);
  });

  it("puts ink text on a light accent and darkens the accent-as-text", () => {
    const t = accentTheme("#FFE066")!; // pale yellow
    expect(t["--cf-on-accent"]).toBe("#1B0D02");
    expect(contrast(t["--cf-orange-text"], "#F6F3F0")).toBeGreaterThanOrEqual(4.5);
  });

  it("darkens a muddy mid-tone so text on the fill stays legible", () => {
    const t = accentTheme("#8A8F99")!; // low-contrast grey-blue
    // Floor: the best text colour must clear AA-large (3:1) on the fill.
    expect(contrast(t["--cf-orange"], t["--cf-on-accent"])).toBeGreaterThanOrEqual(3);
  });

  it("always derives the full token set", () => {
    const t = accentTheme("#2361CE")!;
    expect(Object.keys(t).sort()).toEqual(
      ["--cf-on-accent", "--cf-orange", "--cf-orange-300", "--cf-orange-text"].sort(),
    );
  });
});
